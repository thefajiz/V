from passlib.context import CryptContext

# Create password hasher
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Generate hash for your admin password
admin_password = "Sersi1792"  # Replace with your desired admin password
hashed_password = pwd_context.hash(admin_password)

print("Your hashed admin password is:")
print(hashed_password)

# Generate secret keys
import secrets
print("\nYour secret keys are:")
print("SECRET_KEY=" + secrets.token_urlsafe(32))
print("ADMIN_SECRET_KEY=" + secrets.token_urlsafe(32)) 