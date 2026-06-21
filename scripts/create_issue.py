import os
import json
from gumloop import Gumloop

def main():
    try:
        client = Gumloop()
        payload_str = os.getenv("GUMLOOP_PAYLOAD", "{}")
        payload = json.loads(payload_str)
        
        owner = payload.get("owner", "")
        repo_name = payload.get("repo_name", "")
        title = payload.get("title", "")
        body = payload.get("body", "")
        
        if not owner or not repo_name or not title or not body:
            print(json.dumps({"status": "error", "message": "Missing required fields: owner, repo_name, title, body"}))
            return
            
        res = client.mcp.execute("github", "create_issue", {
            "owner": owner,
            "repo_name": repo_name,
            "title": title,
            "body": body
        })
        result_obj = res.results[0]
        if result_obj.status == "success":
            print(json.dumps({"status": "success", "message": "GitHub issue created successfully!", "data": result_obj.decoded_content}))
        else:
            print(json.dumps({"status": "error", "message": f"GitHub tool error: {result_obj.error}"}))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))

if __name__ == "__main__":
    main()
