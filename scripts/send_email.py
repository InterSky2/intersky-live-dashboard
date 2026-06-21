import os
import json
from gumloop import Gumloop

def main():
    try:
        client = Gumloop()
        payload_str = os.getenv("GUMLOOP_PAYLOAD", "{}")
        payload = json.loads(payload_str)
        
        to = payload.get("to", "")
        subject = payload.get("subject", "")
        body = payload.get("body", "")
        
        if not to or not subject or not body:
            print(json.dumps({"status": "error", "message": "Missing required fields: to, subject, body"}))
            return
            
        res = client.mcp.execute("gmail", "send_email", {
            "to": to,
            "subject": subject,
            "body": body
        })
        result_obj = res.results[0]
        if result_obj.status == "success":
            print(json.dumps({"status": "success", "message": "Email sent successfully!", "data": result_obj.decoded_content}))
        else:
            print(json.dumps({"status": "error", "message": f"Gmail tool error: {result_obj.error}"}))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))

if __name__ == "__main__":
    main()
