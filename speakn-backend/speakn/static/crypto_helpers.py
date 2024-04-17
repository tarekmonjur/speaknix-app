from cryptography.fernet import Fernet

from speakn.settings import settings

ENCRYPTION_KEY = settings.encryption_key


def encrypt_content(text: str) -> str:
    """
    Encrypt the text content using Fernet encryption.

    :param text: The text content to encrypt.
    :return: The encrypted content as a string.
    :raises ValueError: If a ValueError occurs.
    """
    try:
        cipher_suite = Fernet(ENCRYPTION_KEY)

        encrypted_bytes = cipher_suite.encrypt(text.encode("utf-8"))

        return encrypted_bytes.decode("utf-8")
    except Exception as err:
        raise ValueError(str(err))


def decrypt_content(encrypted_content: str) -> str:
    """
    Decrypt the encrypted content using Fernet encryption.

    :param encrypted_content: The encrypted content as a string.
    :return: The decrypted content as a string.
    :raises ValueError: If a ValueError occurs.
    """
    try:
        cipher_suite = Fernet(ENCRYPTION_KEY)

        decrypted_bytes = cipher_suite.decrypt(encrypted_content.encode("utf-8"))

        return decrypted_bytes.decode("utf-8")
    except Exception as err:
        raise ValueError(str(err))
