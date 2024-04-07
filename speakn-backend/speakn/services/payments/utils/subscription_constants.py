from datetime import datetime

from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.products import StripeProductHandler


class SubscriptionStatus:
    """The SubscriptionStatus class defines the possible subscription statuses."""

    ACTIVE = "active"
    INACTIVE = "inactive"
    PENDING = "pending"
    TRIALING = "trialing"
    CANCELED = "canceled"
    PAST_DUE = "past_due"
    UNPAID = "unpaid"
    COMPLETED = "completed"
    FREE = "free"


class FreePlanDetails:
    """
    Details of the Free Plan subscription.

    :ivar voice_limit: The maximum number of voices allowed for this plan.
    :vartype voice_limit: int
    :ivar models_allowed: The list of models allowed for this plan.
    :vartype models_allowed: list[str]
    :ivar character_limit: The maximum number of characters allowed for this plan.
    :vartype character_limit: int
    :ivar stripe_product_id: The product ID of the plan in Stripe.
    :vartype stripe_product_id: str
    :ivar plan_name: The name of the plan.
    :vartype plan_name: str
    :ivar start_date: The start date of the subscription.
    :vartype start_date: datetime.datetime
    :ivar end_date: The end date of the subscription.
    :vartype end_date: datetime.datetime
    """

    voice_limit = 0
    models_allowed = ["eleven_monolingual_v1"]
    character_limit = 300
    stripe_product_id = "prod_OtEqUksCRoVOAu"
    plan_name = "Free Plan"
    start_date = datetime.utcnow()
    end_date = None
    status = "free"


def get_free_plan_data(user_id: str) -> UserSubscription:
    """
    Returns a UserSubscription object with data for the Free Plan.

    :param user_id: The ID of the user.
    :type user_id: str
    :return: A UserSubscription object with data for the Free Plan.
    :rtype: UserSubscription
    """
    free_plan = (StripeProductHandler.search_products("Free Plan"))["data"][0]

    return UserSubscription(
        voice_limit=int(free_plan.metadata.get("voice_limit", 0)),
        character_limit=int(free_plan.metadata.get("character_limit", 0)),
        models_allowed=free_plan.metadata.get("models_allowed", ""),
        plan_name=free_plan["name"],
        status=SubscriptionStatus.FREE,
        stripe_product_id=free_plan["id"],
        user_id=user_id,
        start_date=datetime.utcnow(),
        end_date=None,
    )
