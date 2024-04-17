from fastapi import APIRouter, Depends, HTTPException, status

from speakn.db.exceptions import UserNotFoundError
from speakn.db.models.user import delete_user, get_user_by_email_or_id, update_user
from speakn.db.utils import object_as_dict
from speakn.static.crypto_helpers import decrypt_content
from speakn.web.api.dependancies import CombinedDependencies, get_combined_dependencies
from speakn.web.api.exceptions import UnauthorisedRoute
from speakn.web.api.schemas import ResponseModel
from speakn.web.api.user.helpers import validate_params
from speakn.web.api.user.user_crud.models import (
    UpdateUser,
    User,
    UserData,
    get_user_query,
    update_user_query,
)

router = APIRouter()


@router.get("/get-user")
async def get_user_data(
    user: User = Depends(get_user_query),
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Retrieve user data based on the given user ID or email.

    :param dependancies: CombinedDependencies object containing required =
    :type dependancies: CombinedDependencies
    :param user: User object containing ID or email of the =
                 user to be retrieved.
    :type user: User
    :return: ResponseModel object with the success status
                           and message.
    :rtype: ResponseModel
    :raises UserNotFoundError: If the user does not exists.
    """
    is_logged = validate_params(user.id, user.email)
    if is_logged:
        user.id = dependancies.payload["user"].id

    user_data = (
        await get_user_by_email_or_id(db=dependancies.db, user_id=user.id)
        if is_logged
        else await get_user_by_email_or_id(db=dependancies.db, email=user.email)
    )

    if user_data is None:
        raise UserNotFoundError()

    if is_logged:
        return ResponseModel(
            status=status.HTTP_200_OK,
            data={"user": object_as_dict(user_data)},
            success=True,
            message="User got successfulyy",
        )

    return ResponseModel(
        status=status.HTTP_200_OK,
        data={"user": user_data.not_logged_to_dict()},
        success=True,
        message="User got successfully",
    )


@router.put("/update-user")
async def update_user_data(
    user_data: UserData,
    user: UpdateUser = Depends(update_user_query),
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Update user data based on the given user ID or email.

    :param user_data: UserData object containing data to be updated.
    :type user_data: UserData
    :param user: UpdateUser object containing ID or email of the user to be updated.
    :type user: UpdateUser
    :param dependancies: CombinedDependencies object containing required resources.
    :type dependancies: CombinedDependencies
    :return: ResponseModel object with the success status and message.
    :rtype: ResponseModel
    :raises HTTPException: If the user does not exists.
    :raises UnauthorisedRoute: If the user is not an admin.
    """
    validate_params(user.id, user.email)

    if user_data.role:
        if decrypt_content(dependancies.payload["user"].encrypted_role) != "admin":
            raise UnauthorisedRoute()

    try:
        updated_user = await update_user(
            dependancies.db,
            str(user.id),
            user_data.model_dump(exclude_none=True, exclude_unset=True),
        )
    except UserNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="User updated successfully",
        data={"user": updated_user.not_logged_to_dict()},
    )


@router.delete("/delete-user")
async def delete_user_data(
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Delete user data based on the given user ID or email.

    :param dependancies: CombinedDependencies object containing required resources.
    :type dependancies: CombinedDependencies
    :return: ResponseModel object with the success status and message.
    :rtype: ResponseModel
    :raises HTTPException: If the user does not exists.
    """
    try:
        success = await delete_user(dependancies.db, dependancies.payload["user"].id)
    except UserNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if not success:
        return ResponseModel(
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            success=False,
            message="Failed to delete user",
        )

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="User deleted successfully",
    )
