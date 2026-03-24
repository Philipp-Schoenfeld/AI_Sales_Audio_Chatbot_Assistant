import secrets, os, ssl, smtplib
from PIL import Image
from flask import url_for, current_app
from flask_mail import Message
from email.message import EmailMessage
# from app import mail


# 2FA work around
# https://www.youtube.com/watch?v=g_j6ILT-X0k
def send_reset_email(user):
    email_sender = current_app.config["MAIL_USERNAME"]
    email_password = os.environ.get("Python_2FA")
    email_receiver = [user.email]

    token = user.get_reset_token()
    msg = EmailMessage()
    msg["From"] = "JO! - do not reply"
    msg["To"] = email_receiver
    msg["Subject"] = "JO! Password Reset"
    msg.set_content(
        f"""To reset your password, visit the following link: 
    {url_for("users.reset_token", token=token, _external=True)}   

    If you did not make this request then simply ignore this email and no changes will be made.  
    """
    )
    context = ssl.create_default_context()

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context) as smtp:
        smtp.login(email_sender, email_password)
        smtp.sendmail(email_sender, email_receiver, msg.as_string())
