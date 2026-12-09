import asyncio
import math
import time
from fastapi import WebSocket, WebSocketDisconnect


async def traffic_websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    tick = 0
    try:
        while True:
            tick += 1
            wave = math.sin(tick * 0.45)
            phase = "NS_THROUGH" if (tick // 8) % 2 == 0 else "EW_THROUGH"
            remaining = 24 - ((tick % 8) * 3)
            payload = {
                "is_demo": True,
                "source": "simulation",
                "timestamp": int(time.time()),
                "junction_id": "demo-j1",
                "active_phase": phase,
                "remaining_green_sec": max(3, remaining),
                "approaches": [
                    {
                        "direction": "North",
                        "vehicle_count": int(14 + 4 * wave),
                        "pedestrian_count": 3,
                        "queue_length_m": round(24.0 + 6.5 * wave, 1),
                        "density_pct": int(58 + 12 * wave),
                        "avg_wait_sec": round(22.0 + 4.0 * wave, 1),
                        "signal_color": "green" if phase == "NS_THROUGH" else "red",
                    },
                    {
                        "direction": "South",
                        "vehicle_count": int(12 + 3 * wave),
                        "pedestrian_count": 2,
                        "queue_length_m": round(19.5 + 4.2 * wave, 1),
                        "density_pct": int(49 + 10 * wave),
                        "avg_wait_sec": round(20.5 + 3.0 * wave, 1),
                        "signal_color": "green" if phase == "NS_THROUGH" else "red",
                    },
                    {
                        "direction": "East",
                        "vehicle_count": int(11 - 3 * wave),
                        "pedestrian_count": 4,
                        "queue_length_m": round(18.0 - 4.0 * wave, 1),
                        "density_pct": int(44 - 9 * wave),
                        "avg_wait_sec": round(25.0 - 3.2 * wave, 1),
                        "signal_color": "green" if phase == "EW_THROUGH" else "red",
                    },
                    {
                        "direction": "West",
                        "vehicle_count": int(9 - 2 * wave),
                        "pedestrian_count": 2,
                        "queue_length_m": round(15.2 - 3.0 * wave, 1),
                        "density_pct": int(38 - 7 * wave),
                        "avg_wait_sec": round(21.8 - 2.5 * wave, 1),
                        "signal_color": "green" if phase == "EW_THROUGH" else "red",
                    },
                ],
            }
            await websocket.send_json(payload)
            await asyncio.sleep(3)
    except WebSocketDisconnect:
        return
