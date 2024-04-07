import json
from typing import Any, Dict, Optional

from redis.asyncio import Redis
from slowapi import Limiter
from slowapi.util import get_remote_address

rate_limiter = Limiter(key_func=get_remote_address)


async def retrieve_cached_data(
    cache_key: str,
    redis: Redis,
) -> Optional[Dict[str, Any]]:
    """
    Retrieve cached models from Redis.

    :param redis: The Redis connection pool.
    :type redis: Redis
    :param cache_key: The key used to retrieve the cached data.
    :type cache_key: str
    :return: The cached models if they exist, otherwise None.
    :rtype: dict or None
    """
    cached_data = await redis.get(cache_key)
    if cached_data:
        return json.loads(cached_data)
    return None
