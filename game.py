import os
import time
import math
import random

try:
    import msvcrt
except ImportError:
    msvcrt = None

WIDTH = 60
HEIGHT = 20

player = {'x': WIDTH // 2, 'y': HEIGHT // 2, 'char': 'A'}
enemies = []
bullets = []
health = 5
score = 0
spawn_timer = 0


def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')


def get_input():
    keys = set()
    if msvcrt and msvcrt.kbhit():
        ch = msvcrt.getwch()
        if ch:
            keys.add(ch.lower())
    return keys


def spawn_enemy():
    side = random.choice(['top', 'bottom', 'left', 'right'])
    if side == 'top':
        enemies.append({'x': random.randint(0, WIDTH - 1), 'y': 0})
    elif side == 'bottom':
        enemies.append({'x': random.randint(0, WIDTH - 1), 'y': HEIGHT - 1})
    elif side == 'left':
        enemies.append({'x': 0, 'y': random.randint(0, HEIGHT - 1)})
    else:
        enemies.append({'x': WIDTH - 1, 'y': random.randint(0, HEIGHT - 1)})


def draw():
    buffer = [[' ' for _ in range(WIDTH)] for _ in range(HEIGHT)]
    buffer[player['y']][player['x']] = player['char']
    for enemy in enemies:
        buffer[enemy['y']][enemy['x']] = 'E'
    for bullet in bullets:
        if 0 <= bullet['x'] < WIDTH and 0 <= bullet['y'] < HEIGHT:
            buffer[bullet['y']][bullet['x']] = '*'

    clear_screen()
    print('Консольная игра. WASD движения, q — выход, f — выстрел')
    print(f'Здоровье: {health}  Счет: {score}  Врагов: {len(enemies)}')
    print('-' * WIDTH)
    for row in buffer:
        print(''.join(row))
    print('-' * WIDTH)


def update(keys):
    global health, score, spawn_timer
    if 'w' in keys and player['y'] > 0:
        player['y'] -= 1
    if 's' in keys and player['y'] < HEIGHT - 1:
        player['y'] += 1
    if 'a' in keys and player['x'] > 0:
        player['x'] -= 1
    if 'd' in keys and player['x'] < WIDTH - 1:
        player['x'] += 1
    if 'f' in keys:
        bullets.append({'x': player['x'], 'y': player['y'] - 1, 'dy': -1})

    for bullet in list(bullets):
        bullet['y'] += bullet['dy']
        if bullet['y'] < 0:
            bullets.remove(bullet)

    for enemy in list(enemies):
        dx = player['x'] - enemy['x']
        dy = player['y'] - enemy['y']
        if abs(dx) > abs(dy):
            enemy['x'] += 1 if dx > 0 else -1
        else:
            enemy['y'] += 1 if dy > 0 else -1

        if enemy['x'] == player['x'] and enemy['y'] == player['y']:
            health -= 1
            enemies.remove(enemy)

    for bullet in list(bullets):
        for enemy in list(enemies):
            if bullet['x'] == enemy['x'] and bullet['y'] == enemy['y']:
                score += 5
                bullets.remove(bullet)
                enemies.remove(enemy)
                break

    if spawn_timer <= 0:
        spawn_enemy()
        spawn_timer = 10
    spawn_timer -= 1


def main():
    global health
    while health > 0:
        draw()
        keys = get_input()
        if 'q' in keys:
            break
        update(keys)
        time.sleep(0.1)

    clear_screen()
    print('Игра окончена')
    print(f'Итоговый счет: {score}')


if __name__ == '__main__':
    main()
