#!/bin/sh
set -eu
# Executed once by the official MySQL image in the disposable database.
case "${SV_E2E_RUN_ID:-}" in
  ''|*[!a-z0-9-]*) echo 'Invalid E2E run ID' >&2; exit 1;;
esac
[ "$MYSQL_DATABASE" = school_verify_e2e ]
mysql --protocol=socket -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" <<SQL
CREATE TABLE e2e_guard (run_id VARCHAR(80) NOT NULL PRIMARY KEY);
INSERT INTO e2e_guard VALUES ('$SV_E2E_RUN_ID');
CREATE USER 'sv_e2e_reader'@'%' IDENTIFIED BY 'sv_e2e_reader_only';
GRANT SELECT ON school_verify_e2e.* TO 'sv_e2e_reader'@'%';
SQL
