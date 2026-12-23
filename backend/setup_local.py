"""Create a local environment file once. Existing settings are never overwritten."""
from pathlib import Path
from secrets import token_urlsafe


def main():
    target = Path(__file__).with_name(".env")
    template = target.with_name(".env.example").read_text(encoding="utf-8")
    try:
        with target.open("x", encoding="utf-8") as file:
            file.write(template.replace("JWT_SECRET_KEY=", "JWT_SECRET_KEY=" + token_urlsafe(48)))
    except FileExistsError:
        print("Existing backend/.env retained.")
        return
    print("Created backend/.env. Set GEMINI_API_KEY there to generate employees.")


if __name__ == "__main__":
    main()
