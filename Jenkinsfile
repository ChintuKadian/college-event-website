pipeline {
    agent any

    environment {
        BACKEND_IMAGE  = 'college-event-website-backend:latest'
        FRONTEND_IMAGE = 'college-event-website-frontend:latest'
        K8S_DIR        = 'k8s'
        // Point Jenkins system account to your user's kubernetes config file
        KUBECONFIG     = 'C:/Users/chint/.kube/config'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out code...'
                checkout scm
            }
        }

        stage('Build Backend') {
            steps {
                echo 'Building Spring Boot backend...'
                dir('backend') {
                    bat 'mvn clean package -DskipTests'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building Docker images...'
                bat "docker build -t ${BACKEND_IMAGE} -f Dockerfile.backend ."
                bat "docker build -t ${FRONTEND_IMAGE} -f Dockerfile.frontend ."
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying application to Docker Desktop Kubernetes...'
                // Apply all core manifests
                bat "kubectl apply -f ${K8S_DIR}/"
                
                // Apply all monitoring manifests (including dashboards)
                echo 'Deploying Prometheus and Grafana monitoring...'
                bat "kubectl apply -f ${K8S_DIR}/monitoring/"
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
