from typing import Any, Dict, List

from speakn.db.crud.user_subscription import get_user_active_subscription
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.utils.subscription_constants import (
    SubscriptionStatus,
    get_free_plan_data,
)
from speakn.static.utils import convert_string_to_list
from speakn.web.api.dependancies import CombinedDependencies


async def filter_models_by_subscription(
    models: List[Dict],
    user_subscription: UserSubscription,
):
    """
    Filter a list of models based on the user's subscription.

    :param models: A list of dictionaries representing the models
                   to filter.
    :type models: List[Dict]
    :param user_subscription: The user's subscription object.
    :type user_subscription: UserSubscription
    :return: A filtered list of models.
    :rtype: List[Dict]
    """
    if user_subscription:
        allowed_models = convert_string_to_list(
            text=user_subscription.models_allowed,
            split_by=",",
        )
        return [model for model in models if model["model_id"] in allowed_models]


async def get_models_based_user_subscription(
    dependancies: CombinedDependencies,
    models: List[Dict],
) -> List[Dict[str, Any]]:
    """
    Returns a list of models based on the user's subscription status.

    :param dependancies: The dependencies needed for the function.
    :type dependancies: CombinedDependencies
    :param models: The list of models to filter.
    :type models: List[Dict]
    :return: The filtered list of models.
    :rtype: List[Dict[str, Any]]
    """
    user_subscription = await get_user_active_subscription(
        db=dependancies.db,
        user_id=dependancies.payload["user"].id,
        subscription_status=SubscriptionStatus.ACTIVE,
    )

    if user_subscription:
        models = [
            model
            for model in models
            if model["model_id"]
            in convert_string_to_list(
                text=user_subscription.models_allowed,
                split_by=",",
            )
        ]
    else:
        free_plan = get_free_plan_data(user_id=dependancies.payload["user"].id)
        models = [
            model
            for model in models
            if model["model_id"]
            in convert_string_to_list(text=free_plan.models_allowed, split_by=",")
        ]
    return models
