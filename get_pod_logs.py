import subprocess

def run_diagnostics():
    try:
        # Get pods status
        pods = subprocess.check_output("kubectl get pods", shell=True).decode('utf-8')
        with open("k8s_status3.txt", "w") as f:
            f.write("=== KUBERNETES PODS ===\n")
            f.write(pods)
            
        # Get backend logs
        pods_output = subprocess.check_output("kubectl get pods -o jsonpath=\"{.items[*].metadata.name}\"", shell=True).decode('utf-8')
        backend_pods = [p for p in pods_output.strip().split() if p.startswith("backend-deployment-")]
        if backend_pods:
            logs = subprocess.check_output(f"kubectl logs {backend_pods[0]} --tail=150", shell=True).decode('utf-8')
            with open("k8s_backend_logs2.txt", "w") as f:
                f.write(logs)
    except Exception as e:
        with open("k8s_error_backend.txt", "w") as f:
            f.write(str(e))

if __name__ == "__main__":
    run_diagnostics()
