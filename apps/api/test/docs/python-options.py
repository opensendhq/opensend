import os

from opensend import OpenSend

opensend = OpenSend(
    os.environ["OPENSEND_API_KEY"],
    base_url="http://localhost:2222",
    timeout=10,
)
