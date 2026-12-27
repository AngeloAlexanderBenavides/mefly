from __future__ import annotations

import asyncio
import time
from collections import deque
from contextlib import asynccontextmanager
from typing import Any, AsyncIterator


class QueueFullError(Exception):
    """Raised when the extraction waiting list reaches capacity."""

    def __init__(self, queue_position: int, retry_after_seconds: int, message: str) -> None:
        super().__init__(message)
        self.queue_position = queue_position
        self.retry_after_seconds = retry_after_seconds
        self.message = message


class PhotoExtractionQueue:
    """In-memory FIFO concurrency limiter with rolling ETA estimation."""

    def __init__(self, max_concurrent: int = 2, max_queued: int = 12) -> None:
        self.max_concurrent = max_concurrent
        self.max_queued = max_queued
        self.active_jobs = 0
        self.queued_jobs = 0
        self._recent_durations: deque[float] = deque(maxlen=20)
        self._semaphore: asyncio.Semaphore | None = None
        self._loop: asyncio.AbstractEventLoop | None = None

    def _get_semaphore(self) -> asyncio.Semaphore:
        loop = asyncio.get_running_loop()
        if self._semaphore is None or self._loop is not loop:
            self._semaphore = asyncio.Semaphore(self.max_concurrent)
            self._loop = loop
        return self._semaphore

    @property
    def avg_duration_s(self) -> float:
        if not self._recent_durations:
            return 9.5
        return sum(self._recent_durations) / len(self._recent_durations)

    def _estimate_wait_s(self, position_ahead: int) -> int:
        if position_ahead <= 0:
            return 0
        batches = (position_ahead + self.max_concurrent - 1) // self.max_concurrent
        return max(3, int(round(batches * self.avg_duration_s)))

    def status(self) -> dict[str, Any]:
        is_busy = self.active_jobs >= self.max_concurrent
        ahead = self.queued_jobs + (1 if is_busy else 0)
        return {
            "active_jobs": self.active_jobs,
            "queued_jobs": self.queued_jobs,
            "max_concurrent": self.max_concurrent,
            "max_queued": self.max_queued,
            "is_busy": is_busy,
            "estimated_wait_s": self._estimate_wait_s(ahead) if is_busy else 0,
        }

    @asynccontextmanager
    async def slot(self) -> AsyncIterator[dict[str, Any]]:
        if self.queued_jobs >= self.max_queued:
            retry_after = max(5, min(15, int(round(self.avg_duration_s))))
            raise QueueFullError(
                queue_position=self.queued_jobs + 1,
                retry_after_seconds=retry_after,
                message="La fila de extracción está llena en este momento. Reintentando tu turno automáticamente…",
            )

        sem = self._get_semaphore()
        position_at_entry = self.queued_jobs + (1 if self.active_jobs >= self.max_concurrent else 0)
        enqueue_ts = time.monotonic()
        self.queued_jobs += 1
        acquired = False
        try:
            await sem.acquire()
            acquired = True
        finally:
            self.queued_jobs = max(0, self.queued_jobs - 1)

        waited_s = time.monotonic() - enqueue_ts
        start_ts = time.monotonic()
        self.active_jobs += 1
        ticket: dict[str, Any] = {
            "waited_seconds": round(waited_s, 2),
            "queue_position_at_entry": position_at_entry,
            "active_jobs": self.active_jobs,
        }
        try:
            yield ticket
        finally:
            elapsed = time.monotonic() - start_ts
            ticket["processing_seconds"] = round(elapsed, 2)
            if elapsed > 0.2:
                self._recent_durations.append(elapsed)
            self.active_jobs = max(0, self.active_jobs - 1)
            if acquired:
                sem.release()


photo_queue = PhotoExtractionQueue()
