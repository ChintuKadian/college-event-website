pipeline {
    agent any

    environment {
        BACKEND_IMAGE  = 'college-event-website-backend:latest'
        FRONTEND_IMAGE = 'college-event-website-frontend:latest'
        K8S_DIR        = 'k8s'
    }

    stages {
        stage('Checkout') {
            steps {
                // Checkout code from Git (automatically handled by Jenkins if using multibranch/pipeline from Git)
                echo 'Checking out code...'
            }
        }

        stage('Build Backend') {
            steps {
                echo 'Building Spring Boot backend...'
                dir('backend') {
                    // Execute maven build to compile and package backend
                    bat 'mvn clean package -DskipTests'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building Docker images...'
                // Build frontend and backend images locally
                bat "docker build -t ${BACKEND_IMAGE} -f Dockerfile.backend ."
                bat "docker build -t ${FRONTEND_IMAGE} -f Dockerfile.frontend ."
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying application to Docker Desktop Kubernetes...'
                // Apply core manifests first
                bat "kubectl apply -f ${K8S_DIR}/db-secret.yaml"
                bat "kubectl apply -f ${K8S_DIR}/backend-configmap.yaml"
                bat "kubectl apply -f ${K8S_DIR}/mysql-deployment.yaml"
                bat "kubectl apply -f ${K8S_DIR}/backend-deployment.yaml"
                bat "kubectl apply -f ${K8S_DIR}/frontend-deployment.yaml"

                // Apply monitoring manifests
                echo 'Deploying Prometheus and Grafana monitoring...'
                bat "kubectl apply -f ${K8S_DIR}/monitoring/prometheus.yaml"
                bat "kubectl apply -f ${K8S_DIR}/monitoring/grafana.yaml"
            }
        }
    }

    post {
        success {
            echo 'Symposium website deployed successfully to Kubernetes!'
        }
        failure {
            echo 'Deployment failed. Please check build logs.'
        }
    }
}
