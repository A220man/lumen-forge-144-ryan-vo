from fastapi import APIRouter

router = APIRouter(prefix="/playback", tags=["playback"])

# In-memory source registry for playback lookup.
# Populated with a few sample sources matching the Source model schema.
_PLAYBACK_SOURCES: dict[int, dict] = {
    1: {
        "source_id": 1,
        "name": "Sample Intro Clip",
        "url": "https://example.com/stream/1",
        "type": "hls",
        "poster_url": "https://example.com/poster/1.jpg",
        "poster_aspect_ratio": "16:9",
    },
    2: {
        "source_id": 2,
        "name": "Demo DASH Stream",
        "url": "https://example.com/stream/2",
        "type": "dash",
        "poster_url": "https://example.com/poster/2.jpg",
        "poster_aspect_ratio": "16:9",
    },
    3: {
        "source_id": 3,
        "name": "Training Footage",
        "url": "https://example.com/stream/3",
        "type": "hls",
        "poster_url": "https://example.com/poster/3.jpg",
        "poster_aspect_ratio": "16:9",
    },
}


@router.get("/{source_id}", response_model=dict)
async def get_playback(
    source_id: int,
):
    """Get playback info for a video source.

    Returns playback configuration including stream URL, type, and poster image.
    Supported stream types: hls, dash.

    If the source_id is not found in the registry, a default response is returned
    with the requested source_id and hls type.
    """
    if source_id in _PLAYBACK_SOURCES:
        return _PLAYBACK_SOURCES[source_id]

    # Default fallback for unknown source IDs
    return {
        "source_id": source_id,
        "name": f"Source {source_id}",
        "url": f"https://example.com/stream/{source_id}",
        "type": "hls",
        "poster_url": f"https://example.com/poster/{source_id}.jpg",
        "poster_aspect_ratio": None,
    }
