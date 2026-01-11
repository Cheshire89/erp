import json
from datetime import datetime

# Read the data
with open('db.json', 'r') as f:
    data = json.load(f)

# Group work orders by center
centers_dict = {center['id']: center['name'] for center in data['centers']}
work_orders_by_center = {}

for order in data['workOrders']:
    center_id = order['centerId']
    if center_id not in work_orders_by_center:
        work_orders_by_center[center_id] = []
    work_orders_by_center[center_id].append(order)

# Check for overlaps
overlaps = []

for center_id, orders in work_orders_by_center.items():
    center_name = centers_dict.get(center_id, 'Unknown Center')
    # Sort orders by start date
    sorted_orders = sorted(orders, key=lambda x: x['startDate'])

    for i in range(len(sorted_orders)):
        for j in range(i + 1, len(sorted_orders)):
            order1 = sorted_orders[i]
            order2 = sorted_orders[j]

            start1 = datetime.fromisoformat(
                order1['startDate'].replace('Z', '+00:00'))
            end1 = datetime.fromisoformat(
                order1['endDate'].replace('Z', '+00:00'))
            start2 = datetime.fromisoformat(
                order2['startDate'].replace('Z', '+00:00'))
            end2 = datetime.fromisoformat(
                order2['endDate'].replace('Z', '+00:00'))

            # Check if they overlap
            if start2 < end1:
                overlaps.append({
                    'center': center_name,
                    'center_id': center_id,
                    'order1': {
                        'title': order1['title'],
                        'start': order1['startDate'],
                        'end': order1['endDate']
                    },
                    'order2': {
                        'title': order2['title'],
                        'start': order2['startDate'],
                        'end': order2['endDate']
                    }
                })

# Print results
print(f"Total work centers: {len(centers_dict)}")
print(f"Total work orders: {len(data['workOrders'])}")
print(f"\nOVERLAPS FOUND: {len(overlaps)}\n")

if overlaps:
    for overlap in overlaps:
        print(f"Center: {overlap['center']}")
        print(f"  Order 1: '{overlap['order1']['title']}'")
        print(f"    {overlap['order1']['start']} → {overlap['order1']['end']}")
        print(f"  Order 2: '{overlap['order2']['title']}'")
        print(f"    {overlap['order2']['start']} → {overlap['order2']['end']}")
        print()
else:
    print("✓ No overlaps found!")
