NAME = raycaster-and-mouse-events

all:
	docker compose up --build

down:
	docker compose down

restart:
	docker compose restart

re:
	docker compose down
	docker compose up --build


fclean:
	./clean.sh