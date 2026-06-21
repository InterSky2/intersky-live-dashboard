import os
import json
from gumloop import Gumloop

def main():
    try:
        client = Gumloop()
        payload_str = os.getenv("GUMLOOP_PAYLOAD", "{}")
        payload = json.loads(payload_str)
        
        query = payload.get("query", "label:INBOX")
        max_results = int(payload.get("max_results", 10))
        
        res = client.mcp.execute("gmail", "read_emails", {
            "query": query,
            "max_results": max_results
        })
        result_obj = res.results[0]
        if result_obj.status == "success":
            emails = result_obj.decoded_content
            clean_emails = []
            if isinstance(emails, list):
                for email in emails:
                    if isinstance(email, dict):
                        clean_emails.append({
                            "id": email.get("id", ""),
                            "threadId": email.get("threadId", ""),
                            "subject": email.get("subject", "(No Subject)"),
                            "from": email.get("from", "Unknown Sender"),
                            "to": email.get("to", ""),
                            "date": email.get("date", ""),
                            "body": email.get("body", ""),
                            "hasAttachments": email.get("hasAttachments", False)
                        })
            print(json.dumps({"status": "success", "data": clean_emails}))
        else:
            print(json.dumps({"status": "error", "message": f"Gmail tool error: {result_obj.error}"}))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))

if __name__ == "__main__":
    main()
