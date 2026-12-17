<?php

namespace Tests\Unit;

use App\Database\PostgresConnection;
use DateTimeImmutable;
use PDO;
use PDOStatement;
use PHPUnit\Framework\TestCase;

class PostgresConnectionTest extends TestCase
{
    public function test_prepare_bindings_preserves_booleans_when_emulated_prepares_enabled(): void
    {
        $conn = new PostgresConnection(fn () => null, 'neondb', '', [
            'options' => [PDO::ATTR_EMULATE_PREPARES => true],
        ]);

        $now = new DateTimeImmutable('2026-12-17 12:00:00');
        $prepared = $conn->prepareBindings([true, false, $now, 'text', 42]);

        $this->assertSame(true, $prepared[0]);
        $this->assertSame(false, $prepared[1]);
        $this->assertSame('2026-12-17 12:00:00', $prepared[2]);
        $this->assertSame('text', $prepared[3]);
        $this->assertSame(42, $prepared[4]);
    }

    public function test_prepare_bindings_casts_booleans_when_emulated_prepares_disabled(): void
    {
        $conn = new PostgresConnection(fn () => null, 'neondb', '', [
            'options' => [PDO::ATTR_EMULATE_PREPARES => false],
        ]);

        $prepared = $conn->prepareBindings([true, false]);

        $this->assertSame(1, $prepared[0]);
        $this->assertSame(0, $prepared[1]);
    }

    public function test_bind_values_uses_param_bool_for_booleans(): void
    {
        $conn = new PostgresConnection(fn () => null, 'neondb', '', [
            'options' => [PDO::ATTR_EMULATE_PREPARES => true],
        ]);

        $calls = [];
        $stmt = new class($calls) extends PDOStatement {
            private array $calls;

            public function __construct(array &$calls)
            {
                $this->calls = &$calls;
            }

            public function bindValue(string|int $param, mixed $value, int $type = PDO::PARAM_STR): bool
            {
                $this->calls[] = [$param, $value, $type];
                return true;
            }
        };

        $conn->bindValues($stmt, [false, 7, 'hello']);

        $this->assertSame([
            [1, false, PDO::PARAM_BOOL],
            [2, 7, PDO::PARAM_INT],
            [3, 'hello', PDO::PARAM_STR],
        ], $calls);
    }
}
