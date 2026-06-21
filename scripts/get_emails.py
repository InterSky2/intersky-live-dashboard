import json
import sys
from gumloop import Gumloop

def main():
    try:
        client = Gumloop()
        res = client.mcp.execute("gmail", "read_emails", {"query": "label:INBOX", "max_results": 10})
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
