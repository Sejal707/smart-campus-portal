pipeline {
    agent any

    environment {
        COMPOSE_FILE = 'docker-compose.yml'
    }

    stages {
        stage('Clone Repository') {
            steps {
                git branch: 'main', url: 'https://github.com/Sejal707/smart-campus-portal'
            }
        }

        stage('Build Docker Images') {
            steps {
                sh 'docker-compose build --no-cache'
            }
        }

        stage('Stop Old Containers') {
            steps {
                sh 'docker-compose down || true'
            }
        }

        stage('Run New Containers') {
            steps {
                sh 'docker-compose up -d'
            }
        }

        stage('Health Check') {
            steps {
                sh 'sleep 10 && curl -f http://localhost:5000/api/health || exit 1'
            }
        }
    }

    post {
        success {
            echo 'Deployment successful! Smart Campus Portal is live.'
        }
        failure {
            echo 'Deployment failed. Check logs.'
        }
    }
}
