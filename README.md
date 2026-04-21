# Strecklista

En strecklista. Fast digital.

# Run

You can run build and run using make, or with Docker. Frontend runs on port 8080, the compose file maps this to 2433.

## With docker

1. Clone repo
2. In compose.yml, enter admin password and a generated JWT token
3. <code>$ docker compose up -d</code>

# Run Make

1. Clone repo
2. Enter admin password and a generated JTW token in backend/.env
3. <code>$ make build && make run</code>
