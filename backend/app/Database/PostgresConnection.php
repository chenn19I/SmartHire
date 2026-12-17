<?php

namespace App\Database;

use DateTimeInterface;
use Illuminate\Database\PostgresConnection as BasePostgresConnection;
use PDO;

class PostgresConnection extends BasePostgresConnection
{
    /**
     * Prepare query bindings without coercing booleans to integers when emulated prepares are enabled.
     *
     * @param  array  $bindings
     * @return array
     */
    public function prepareBindings(array $bindings)
    {
        $grammar = $this->getQueryGrammar();

        foreach ($bindings as $key => $value) {
            if ($value instanceof DateTimeInterface) {
                $bindings[$key] = $value->format($grammar->getDateFormat());
            } elseif (is_bool($value) && !$this->isEmulatedPrepares()) {
                $bindings[$key] = (int) $value;
            }
        }

        return $bindings;
    }

    /**
     * Bind values using PDO::PARAM_BOOL for booleans so emulated prepares emit valid Postgres boolean literals.
     *
     * @param  \PDOStatement  $statement
     * @param  array  $bindings
     * @return void
     */
    public function bindValues($statement, $bindings)
    {
        foreach ($bindings as $key => $value) {
            $statement->bindValue(
                is_string($key) ? $key : $key + 1,
                $value,
                match (true) {
                    is_bool($value) => PDO::PARAM_BOOL,
                    is_int($value) => PDO::PARAM_INT,
                    is_resource($value) => PDO::PARAM_LOB,
                    default => PDO::PARAM_STR,
                },
            );
        }
    }

    protected function isEmulatedPrepares(): bool
    {
        return (bool) ($this->config['options'][PDO::ATTR_EMULATE_PREPARES] ?? false);
    }
}
