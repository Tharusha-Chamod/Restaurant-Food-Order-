
Firebase Structure:

{
  "orders": {
    "autoId": {
      "orderId": "123",
      "tableNumber": 3,
      "items": {
        "Burger": 2,
        "Pizza": 1
      },
      "totalPrice": 22,
      "status": "Pending"
    }
  },
  "robotCommand": {
    "targetTable": 0
  }
}

1. Create Firebase Realtime Database.
2. Paste Firebase config into index.html and admin.html.
3. Upload index.html and admin.html.
4. Flash esp32_food_robot.ino to ESP32.
