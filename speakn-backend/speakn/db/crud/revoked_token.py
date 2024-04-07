from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.models.revoked_tokens import RevokedToken


async def is_token_revoked(db: AsyncSession, jti: str) -> bool:
    """
    Check if a token has been revoked.

    :param db: The database session.
    :type db: AsyncSession
    :param jti: JWT token identifier.
    :type jti: str
    :return: True if the token is revoked, False otherwise.
    :rtype: bool
    """
    revoked_token_query = select(RevokedToken).where(RevokedToken.jti == jti)
    result = await db.execute(revoked_token_query)
    revoked_token = result.scalar_one_or_none()
    return revoked_token is not None


async def revoke_token_from_db(db: AsyncSession, jti: str) -> None:
    """
    Add a token to the revoked tokens database.

    :param db: The database session.
    :type db: AsyncSession
    :param jti: JWT token identifier.
    :type jti: str
    """
    revoked_token = RevokedToken(jti=jti)
    db.add(revoked_token)
    await db.commit()
