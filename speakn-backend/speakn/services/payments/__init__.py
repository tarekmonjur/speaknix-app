"""Payment Services for speakn."""
import stripe

from speakn.settings import settings

stripe.api_key = settings.get_stripe_secret_key()
