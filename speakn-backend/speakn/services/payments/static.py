from enum import Enum
from typing import Dict, Type

from speakn.services.payments.exceptions import (
    StripeCreationError,
    StripeDeletionError,
    StripeError,
    StripeRetrievalError,
    StripeUpdateError,
)

CREATION: str = "creation"
RETRIEVAL: str = "retrieval"
UPDATE: str = "update"
DELETION: str = "deletion"


class Operation(Enum):
    """
    Enumeration representing common operations in a system.

    This enumeration defines standard operations that are commonly used in various
    parts of a system, such as creation, retrieval, update, and deletion. It is often
    used to indicate the type of operation being performed when handling exceptions
    or logging.

    :seealso: Usage of this enumeration in various parts of the system for
              clarity in code.
    """

    CREATION = "creation"
    RETRIEVAL = "retrieval"
    UPDATE = "update"
    DELETION = "deletion"


OPERATION_EXCEPTION_MAP: Dict[str, Type[StripeError]] = {
    Operation.CREATION.value: StripeCreationError,
    Operation.RETRIEVAL.value: StripeRetrievalError,
    Operation.UPDATE.value: StripeUpdateError,
    Operation.DELETION.value: StripeDeletionError,
}
