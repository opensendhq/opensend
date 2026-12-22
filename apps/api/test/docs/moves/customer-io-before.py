import os

from customerio import Client

customer_io = Client(api_key=os.environ["CUSTOMER_IO_API_KEY"])

customer_io.identify(id="user_42", email="ada@example.com", first_name="Ada", plan="pro")

customer_io.track(customer_id="user_42", name="order_paid", data={"total": 42})

answer = customer_io.send_email(
    {
        "to": "ada@example.com",
        "identifiers": {"id": "user_42"},
        "transactional_message_id": "receipt",
        "message_data": {"name": "Ada", "order": "1042"},
    }
)

print(answer["delivery_id"])
