from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from google.oauth2 import id_token
from google.auth.transport import requests
from pydantic import BaseModel
import os

from ..database import get_db
from ..models import User

router = APIRouter()

GOOGLE_CLIENT_ID = os.getenv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "8532418030-sh9c6tt89rfccv35bog9gcikpo6ind76.apps.googleusercontent.com")

class TokenPayload(BaseModel):
    token: str

@router.post("/google")
def google_auth(payload: TokenPayload, db: Session = Depends(get_db)):
    try:
        # Verify the token
        idinfo = id_token.verify_oauth2_token(payload.token, requests.Request(), GOOGLE_CLIENT_ID)
        
        # Get user info
        google_id = idinfo['sub']
        email = idinfo['email']
        name = idinfo.get('name', '')
        picture = idinfo.get('picture', '')

        # Check if user exists
        user = db.query(User).filter(User.google_id == google_id).first()
        if not user:
            # Create new user
            user = User(google_id=google_id, email=email, name=name, picture_url=picture)
            db.add(user)
            db.commit()
            db.refresh(user)

        return {"status": "success", "user": {"id": user.id, "email": user.email, "name": user.name, "picture": user.picture_url}}
    except ValueError:
        # Invalid token
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Google token")
