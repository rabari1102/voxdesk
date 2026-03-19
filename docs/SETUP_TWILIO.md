# Twilio Setup Guide for VoxDesk

## 1. Create Twilio Account
- Sign up at twilio.com (free trial includes $15 credit)

## 2. Buy a Phone Number
- Twilio Console → Phone Numbers → Buy a Number
- Ensure it has Voice capability

## 3. Configure Webhook URLs
Set your Twilio number's Voice webhook to:
```
POST https://your-domain.com/api/calls/inbound
```

Status Callback:
```
POST https://your-domain.com/api/calls/status
```

## 4. Local Development with ngrok
```bash
ngrok http 3000
# Copy the HTTPS URL e.g. https://abc123.ngrok.io
# Set TWILIO webhooks to https://abc123.ngrok.io/api/calls/inbound
```

## 5. Environment Variables
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```
