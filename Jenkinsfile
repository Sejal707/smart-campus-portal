pipeline {
    agent any

    options {
        // We do an explicit checkout stage so the demo shows the pipeline flow clearly.
        skipDefaultCheckout(true)
    }

    environment {
        COMPOSE_FILE = 'docker-compose.yml'
    }

    stages {
        stage('Checkout') {
            steps {
                // Reuse the repository configuration from the Jenkins job.
                checkout scm
            }
        }

        stage('Verify Tools') {
            steps {
                script {
                    // Prefer modern Docker Compose, but keep a safe fallback for older hosts.
                    env.COMPOSE_CMD = sh(
                        script: '''
                            set -e
                            if docker compose version >/dev/null 2>&1; then
                              echo "docker compose"
                            elif docker-compose --version >/dev/null 2>&1; then
                              echo "docker-compose"
                            else
                              echo "Docker Compose is not available for the Jenkins runtime." >&2
                              exit 1
                            fi
                        ''',
                        returnStdout: true
                    ).trim()
                }

                sh '''
                    set -e
                    git --version
                    docker --version
                    ${COMPOSE_CMD} version
                    df -h

                    # Keep runtime secrets out of Git. For the demo, place a real .env file
                    # in Jenkins home on the EC2 host and copy it into the workspace here.
                    if [ -f /var/jenkins_home/.env ]; then
                      cp /var/jenkins_home/.env .env
                    elif [ -f /var/lib/jenkins/.env ]; then
                      cp /var/lib/jenkins/.env .env
                    else
                      echo "Missing Jenkins environment file (.env)." >&2
                      echo "Create /var/jenkins_home/.env for containerized Jenkins" >&2
                      echo "or /var/lib/jenkins/.env for host-installed Jenkins." >&2
                      exit 1
                    fi

                    test -f .env
                '''
            }
        }

        stage('Build Frontend') {
            steps {
                // Build the frontend image first so UI problems fail early and clearly.
                sh 'docker build --build-arg VITE_API_URL=/ -t smart-campus-portal-frontend:jenkins ./frontend'
            }
        }

        stage('Build Backend') {
            steps {
                // Build the backend image separately so Python/native dependency errors are easy to explain.
                sh 'docker build -t smart-campus-portal-backend:jenkins ./backend'
            }
        }

        stage('Docker Compose Build') {
            steps {
                // Rebuild the final stack using the compose definition that will be deployed on EC2.
                sh '${COMPOSE_CMD} build'
            }
        }

        stage('Docker Compose Down') {
            steps {
                // Stop the previous stack before replacing it with the new one.
                sh '${COMPOSE_CMD} down || true'
            }
        }

        stage('Docker Compose Up') {
            steps {
                // Start the updated application in detached mode so Jenkins can continue.
                sh '${COMPOSE_CMD} up -d'
            }
        }

        stage('Health Check') {
            steps {
                // Validate the backend API from inside the backend container.
                sh '''
                    set -e
                    ${COMPOSE_CMD} ps
                    ${COMPOSE_CMD} exec -T backend python -c "import urllib.request; r = urllib.request.urlopen('http://127.0.0.1:5000/api/health', timeout=15); body = r.read().decode(); print(body); assert r.status == 200"
                '''

                // Validate that the frontend container is serving the built site.
                sh '${COMPOSE_CMD} exec -T frontend wget -q -O - http://127.0.0.1 >/dev/null'
            }
        }
    }

    post {
        always {
            sh '${COMPOSE_CMD:-docker-compose} ps || true'
        }

        success {
            echo 'Deployment successful! Smart Campus Portal is live.'
        }

        failure {
            echo 'Deployment failed. Check logs.'
        }
    }
}
