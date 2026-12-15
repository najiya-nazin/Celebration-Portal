#!/usr/bin/env bash
set -o errexit

pip install -r src/requirements.txt
python src/backend/manage.py collectstatic --no-input
python src/backend/manage.py migrate
