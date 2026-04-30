import boto3
from botocore.exceptions import BotoCoreError, ClientError
from flask import current_app


def _build_client():
    kwargs = {"region_name": current_app.config.get("AWS_REGION", "us-east-1")}
    access_key = current_app.config.get("AWS_ACCESS_KEY_ID")
    secret_key = current_app.config.get("AWS_SECRET_ACCESS_KEY")

    if access_key and secret_key:
        kwargs["aws_access_key_id"] = access_key
        kwargs["aws_secret_access_key"] = secret_key

    return boto3.client("s3", **kwargs)


def upload_face_image(file_bytes, student_id):
    bucket = current_app.config.get("S3_BUCKET_NAME")
    region = current_app.config.get("AWS_REGION", "us-east-1")
    visibility = current_app.config.get("S3_OBJECT_VISIBILITY", "private")

    if not bucket:
        raise ValueError("S3_BUCKET_NAME is not configured.")

    object_key = f"faces/{student_id}.jpg"
    client = _build_client()
    put_object_kwargs = {
        "Bucket": bucket,
        "Key": object_key,
        "Body": file_bytes,
        "ContentType": "image/jpeg",
    }
    if visibility == "public":
        put_object_kwargs["ACL"] = "public-read"
    else:
        put_object_kwargs["ACL"] = "private"

    try:
        client.put_object(**put_object_kwargs)
    except ClientError as exc:
        error_code = exc.response.get("Error", {}).get("Code")
        if error_code != "AccessControlListNotSupported":
            raise RuntimeError("Failed to upload face image to S3.") from exc

        client.put_object(
            Bucket=bucket,
            Key=object_key,
            Body=file_bytes,
            ContentType="image/jpeg",
        )
    except BotoCoreError as exc:
        raise RuntimeError("Failed to upload face image to S3.") from exc

    return f"https://{bucket}.s3.{region}.amazonaws.com/{object_key}"


def generate_presigned_face_url(student_id, expires_in=600):
    bucket = current_app.config.get("S3_BUCKET_NAME")
    if not bucket:
        raise ValueError("S3_BUCKET_NAME is not configured.")

    client = _build_client()
    object_key = f"faces/{student_id}.jpg"

    try:
        return client.generate_presigned_url(
            "get_object",
            Params={"Bucket": bucket, "Key": object_key},
            ExpiresIn=expires_in,
        )
    except (BotoCoreError, ClientError) as exc:
        raise RuntimeError("Failed to generate a presigned face image URL.") from exc
