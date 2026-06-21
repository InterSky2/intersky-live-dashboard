import os
import json
from gumloop import Gumloop

def main():
    try:
        client = Gumloop()
        payload_str = os.getenv("GUMLOOP_PAYLOAD", "{}")
        payload = json.loads(payload_str)
        
        query = payload.get("query", "is:open")
        max_results = int(payload.get("max_results", 10))
        
        res = client.mcp.execute("github", "search_issues", {
            "query": query,
            "max_results": max_results
        })
        result_obj = res.results[0]
        if result_obj.status == "success":
            decoded = result_obj.decoded_content
            clean_issues = []
            if isinstance(decoded, list) and decoded:
                result_dict = decoded[0]
                nodes = result_dict.get("nodes", [])
                for node in nodes:
                    if isinstance(node, dict) and node:
                        clean_issues.append({
                            "id": node.get("id", ""),
                            "number": node.get("number", 0),
                            "title": node.get("title", "(No Title)"),
                            "body": node.get("body", ""),
                            "url": node.get("url", ""),
                            "state": node.get("state", ""),
                            "createdAt": node.get("createdAt", ""),
                            "updatedAt": node.get("updatedAt", ""),
                            "repository": node.get("repository", {}).get("nameWithOwner") if node.get("repository") else "Unknown",
                            "author": {
                                "login": node.get("author", {}).get("login", "Unknown") if node.get("author") else "Unknown",
                                "avatarUrl": node.get("author", {}).get("avatarUrl", "") if node.get("author") else ""
                            },
                            "comments": node.get("comments", {}).get("totalCount", 0) if node.get("comments") else 0,
                            "labels": [
                                {
                                    "name": label.get("name", ""),
                                    "color": label.get("color", "")
                                } for label in node.get("labels", {}).get("nodes", []) if label
                            ] if node.get("labels") else []
                        })
            print(json.dumps({"status": "success", "data": clean_issues}))
        else:
            print(json.dumps({"status": "error", "message": f"GitHub tool error: {result_obj.error}"}))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))

if __name__ == "__main__":
    main()
