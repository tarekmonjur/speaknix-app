import json
from typing import Any, Dict, List, Optional, TypeAlias

from fastapi import APIRouter, Depends, HTTPException, status
from redis.asyncio import Redis

from speakn.services.payments.products import StripeProductHandler
from speakn.services.redis.dependency import get_redis_pool
from speakn.web.api.dependancies import CustomJSONEncoder
from speakn.web.api.schemas import ResponseModel

router = APIRouter(
    prefix="/products",
    tags=["Products"],
)

LIST_DICT: TypeAlias = List[Dict[str, Any]]


@router.get("/", response_model=ResponseModel)
async def get_all_products(redis: Redis = Depends(get_redis_pool)) -> ResponseModel:
    """
    Retrieve all products from cache or database.

    :param redis: Redis instance.
    :type redis: Redis
    :return: ResponseModel instance.
    :rtype: ResponseModel
    """
    cache_key = "all-products"
    products = await get_cached_products(redis, cache_key)
    if not products:
        products = await fetch_and_cache_products(redis, cache_key)

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="Products fetched successfully",
        data={"products": products},
    )


async def get_cached_products(
    redis: Redis,
    cache_key: str,
) -> Optional[LIST_DICT]:
    """
    Try to retrieve products from cache.

    :param redis: Redis connection.
    :param cache_key: Key for caching products.
    :return: List of products or None.
    """
    cached_data = await redis.get(cache_key)
    if cached_data:
        return json.loads(cached_data)
    return None


async def fetch_and_cache_products(
    redis: Redis,
    cache_key: str,
) -> LIST_DICT:
    """
    Fetch products from Stripe and cache them.

    :param redis: Redis connection.
    :param cache_key: Key for caching products.
    :return: List of products.
    :raises HTTPException: If there's an issue fetching the products.
    """
    try:
        products = StripeProductHandler.list_all_products(active=True)["data"]
        if not products:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No products found",
            )
        products = sort_products(products)
        encoded_data = json.dumps(products, cls=CustomJSONEncoder)
        await redis.set(cache_key, encoded_data, ex=60 * 60)
        return products
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


def sort_products(products: LIST_DICT) -> LIST_DICT:
    """
    Sort products based on their default price.

    :param products: List of products to be sorted.
    :return: Sorted list of products.
    """
    return sorted(
        products,
        key=lambda product: product.get("default_price", {}).get("unit_amount", 0),
        reverse=False,
    )
