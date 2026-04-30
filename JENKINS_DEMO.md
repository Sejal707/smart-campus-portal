# Jenkins Demo Setup

Use this file to configure and present the Smart Campus Student Portal pipeline in Jenkins.

## GitHub Source

- Repository URL: `https://github.com/Sejal707/smart-campus-portal.git`
- Branch: `main`
- Pipeline file: `Jenkinsfile`

## Jenkins Job Type

Create a **Pipeline** job named `smart-campus-portal`.

### Option A: Pipeline script from SCM

Use this when Jenkins can pull directly from GitHub.

- Definition: `Pipeline script from SCM`
- SCM: `Git`
- Repository URL: `https://github.com/Sejal707/smart-campus-portal.git`
- Branch Specifier: `*/main`
- Script Path: `Jenkinsfile`

### Option B: Inline pipeline

Use this when you want to paste the pipeline manually into Jenkins.

- Definition: `Pipeline script`
- Copy the contents of `Jenkinsfile` into Jenkins directly

## What the Pipeline Does

1. Clones the GitHub repository
2. Builds Docker images with `docker-compose build --no-cache`
3. Stops old containers
4. Starts fresh containers
5. Runs a backend health check on `/api/health`

## EC2 Host Requirements

The Jenkins machine must have:

- Docker installed
- `docker-compose` installed
- Access to the project workspace
- A valid `.env` file in the deployment directory

## Required Ports

Open these inbound ports on the EC2 security group:

- `22` for SSH
- `80` for the app
- `5000` for backend API
- `8080` for Jenkins

## Demo Checklist

Show these during your presentation:

1. GitHub repository root
2. Commit history on `main`
3. `Jenkinsfile` in the repo
4. Jenkins job configuration pointing to GitHub
5. A successful pipeline build
6. Stage view with all pipeline stages
7. Deployed app URL

## Quick Troubleshooting

- If Jenkins cannot reach GitHub, verify outbound internet access from EC2.
- If the job fails at Docker steps, verify Jenkins has permission to run Docker.
- If the app does not open on the EC2 IP, confirm the frontend container is listening on port `80`.
- If `/api/health` fails, inspect backend container logs with `docker-compose logs backend`.
