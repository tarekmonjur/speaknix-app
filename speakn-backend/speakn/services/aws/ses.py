import json
from typing import Any, Dict

import boto3
from botocore.exceptions import ClientError
from fastapi import HTTPException, status

from speakn.settings import settings


class EmailService:
    """The `EmailService` class provides methods for sending emails using the AWS."""

    def __init__(self):
        self.ses = boto3.client(
            "ses",
            region_name=settings.AWS_SES_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY,
            aws_secret_access_key=settings.AWS_SECRET_KEY,
        )
        self.sender_email = settings.AWS_SES_VERIFIED_MAIL

    def send_email(self, to_email: str, subject: str, message: str):
        """
        Sends an email using Amazon SES.

        :param to_email: The email address of the recipient.
        :type to_email: str
        :param subject: The subject of the email.
        :type subject: str
        :param message: The message body of the email.
        :type message: str
        :return: The message ID of the sent email.
        :rtype: str
        :raises HTTPException: If the email sending fails.
        """
        try:
            response = self.ses.send_email(
                Source=self.sender_email,
                Destination={"ToAddresses": [to_email]},
                Message={
                    "Subject": {"Data": subject},
                    "Body": {"Text": {"Data": message}},
                },
            )
            return response["MessageId"]
        except ClientError as err:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )

    def send_templated_email(
        self,
        to_email: str,
        template_name: str,
        template_data: Dict[str, Any],
    ):
        """
        Sends a templated email using Amazon SES.

        :param to_email: The email address of the recipient.
        :type to_email: str
        :param template_name: The name of the email template to use.
        :type template_name: str
        :param template_data: The data to be used to fill in the
                              email template.
        :type template_data: dict
        :return: The message ID of the sent email.
        :rtype: str
        :raises HTTPException: If the email sending fails.
        """
        try:
            response = self.ses.send_templated_email(
                Source=self.sender_email,
                Destination={"ToAddresses": [to_email]},
                Template=template_name,
                TemplateData=json.dumps(template_data),
            )
            return response["MessageId"]
        except ClientError as err:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )
