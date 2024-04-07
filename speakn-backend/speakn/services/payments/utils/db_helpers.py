from typing import Optional, Tuple

from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.crud.character_usage import create_or_update_character_usage
from speakn.db.crud.user_subscription import create_or_update_user_subscription
from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription


async def update_subscription_and_character_usage(
    db: AsyncSession,
    user_subscription: UserSubscription,
    character_usage: CharacterUsage,
) -> Tuple[Optional[UserSubscription], Optional[CharacterUsage]]:
    """
    Update the user subscription and character usage in the database.

    :param db: AsyncSession object representing the database session
    :param user_subscription: UserSubscription object representing the
                              user's subscription
    :param character_usage: CharacterUsage object representing the user's
                            character usage
    :return: Tuple of updated UserSubscription and CharacterUsage objects
    :raises Exception: if there is an error during the database transaction
    """
    try:
        updated_user_subscription = await create_or_update_user_subscription(
            db,
            user_subscription,
        )
        updated_character_usage = await create_or_update_character_usage(
            db,
            character_usage,
            updated_user_subscription,
        )
        await db.commit()
        return updated_user_subscription, updated_character_usage
    except Exception as err:
        await db.rollback()
        raise err
