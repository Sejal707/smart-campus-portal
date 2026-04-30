from math import asin, cos, radians, sin, sqrt


def haversine_distance_meters(latitude_a, longitude_a, latitude_b, longitude_b):
    earth_radius_meters = 6371000

    latitude_delta = radians(latitude_b - latitude_a)
    longitude_delta = radians(longitude_b - longitude_a)

    latitude_a_radians = radians(latitude_a)
    latitude_b_radians = radians(latitude_b)

    haversine_formula = (
        sin(latitude_delta / 2) ** 2
        + cos(latitude_a_radians) * cos(latitude_b_radians) * sin(longitude_delta / 2) ** 2
    )
    arc = 2 * asin(sqrt(haversine_formula))
    return earth_radius_meters * arc


def location_verification(latitude, longitude, target_latitude, target_longitude, allowed_radius_meters):
    distance = haversine_distance_meters(latitude, longitude, target_latitude, target_longitude)
    return {
        "distance_meters": round(distance, 2),
        "within_radius": distance <= allowed_radius_meters,
    }
