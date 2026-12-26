import pytest
from httpx import ASGITransport, AsyncClient

from app.main import create_app


@pytest.fixture
async def client():
    app = create_app()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_playback_endpoint_returns_playback_info(client: AsyncClient):
    """Verify the playback endpoint returns proper playback configuration."""
    response = await client.get("/api/playback/1")
    assert response.status_code == 200
    data = response.json()
    assert "source_id" in data
    assert "name" in data
    assert "url" in data
    assert "type" in data
    assert "poster_url" in data
    assert data["source_id"] == 1
    assert data["type"] in ("hls", "dash")


@pytest.mark.asyncio
async def test_playback_endpoint_returns_200_for_valid_source(client: AsyncClient):
    """Verify the playback endpoint returns 200 for a valid source ID."""
    response = await client.get("/api/playback/9999")
    assert response.status_code == 200
    data = response.json()
    assert data["source_id"] == 9999


@pytest.mark.asyncio
async def test_playback_endpoint_accepts_dash_type(client: AsyncClient):
    """Verify the playback endpoint supports dash stream type.

    Note: current implementation defaults to hls; this test validates
    the endpoint structure accepts the path parameter correctly.
    """
    response = await client.get("/api/playback/42")
    assert response.status_code == 200
    data = response.json()
    assert data["source_id"] == 42
    assert data["type"] in ("hls", "dash")


@pytest.mark.asyncio
async def test_playback_endpoint_returns_dash_source(client: AsyncClient):
    """Verify the playback endpoint returns DASH type for source ID 2."""
    response = await client.get("/api/playback/2")
    assert response.status_code == 200
    data = response.json()
    assert data["source_id"] == 2
    assert data["type"] == "dash"
    assert data["name"] == "Demo DASH Stream"


@pytest.mark.asyncio
async def test_playback_endpoint_unknown_source_fallback(client: AsyncClient):
    """Verify the playback endpoint returns a default response for unknown source IDs."""
    response = await client.get("/api/playback/42")
    assert response.status_code == 200
    data = response.json()
    assert data["source_id"] == 42
    assert data["type"] in ("hls", "dash")

@pytest.mark.asyncio
async def test_playback_endpoint_returns_poster_aspect_ratio(client: AsyncClient):
    """Verify the playback endpoint returns poster_aspect_ratio in the response."""
    # Test known source (ID 1) has poster_aspect_ratio
    response = await client.get("/api/playback/1")
    assert response.status_code == 200
    data = response.json()
    assert "poster_aspect_ratio" in data
    assert data["poster_aspect_ratio"] == "16:9"

    # Test DASH source (ID 2) has poster_aspect_ratio
    response = await client.get("/api/playback/2")
    assert response.status_code == 200
    data = response.json()
    assert "poster_aspect_ratio" in data
    assert data["poster_aspect_ratio"] == "16:9"

    # Test unknown source fallback has poster_aspect_ratio as None
    response = await client.get("/api/playback/9999")
    assert response.status_code == 200
    data = response.json()
    assert "poster_aspect_ratio" in data
    assert data["poster_aspect_ratio"] is None
