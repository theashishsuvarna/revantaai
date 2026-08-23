from pydantic import BaseModel, Field, model_validator


class UserCreate(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=6, max_length=128)
    company_name: str = Field(min_length=2, max_length=255)
    company_goal: str = Field(min_length=8, max_length=1200)


class UserLogin(BaseModel):
    identifier: str | None = Field(default=None, min_length=2, max_length=255)
    email: str | None = Field(default=None, min_length=3, max_length=255)
    password: str

    @model_validator(mode="after")
    def validate_identifier(self) -> "UserLogin":
        if not self.identifier and not self.email:
            raise ValueError("identifier or email is required")
        return self

    @property
    def resolved_identifier(self) -> str:
        return self.identifier or str(self.email or "")


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    auto_order_enabled: bool

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    token: Token
    user: UserOut
