#include <iostream>
#include <vector>
#include <cstdlib>
#include <ctime>
#include <cmath>
#ifdef _WIN32
#include <conio.h>
#include <windows.h>
#else
#include <termios.h>
#include <unistd.h>
#include <fcntl.h>
#endif

const int WIDTH = 60;
const int HEIGHT = 20;

struct Entity {
    int x, y;
};

Entity player{WIDTH / 2, HEIGHT / 2};
std::vector<Entity> enemies;
std::vector<Entity> bullets;
int health = 5;
int score = 0;
int spawnTimer = 0;

#ifdef _WIN32
bool keyPressed(char &key) {
    if (_kbhit()) {
        key = _getch();
        return true;
    }
    return false;
}
#else
void setBufferedInput(bool enable) {
    static bool enabled = true;
    static struct termios old;
    struct termios newt;
    if (enable && !enabled) {
        tcsetattr(STDIN_FILENO, TCSANOW, &old);
        enabled = true;
    } else if (!enable && enabled) {
        tcgetattr(STDIN_FILENO, &old);
        newt = old;
        newt.c_lflag &= ~(ICANON | ECHO);
        tcsetattr(STDIN_FILENO, TCSANOW, &newt);
        enabled = false;
    }
}

bool keyPressed(char &key) {
    setBufferedInput(false);
    int bytesWaiting;
    ioctl(STDIN_FILENO, FIONREAD, &bytesWaiting);
    if (bytesWaiting > 0) {
        key = getchar();
        return true;
    }
    return false;
}
#endif

void clearScreen() {
#ifdef _WIN32
    system("cls");
#else
    system("clear");
#endif
}

void spawnEnemy() {
    int side = rand() % 4;
    Entity e;
    if (side == 0) { e.x = rand() % WIDTH; e.y = 0; }
    if (side == 1) { e.x = rand() % WIDTH; e.y = HEIGHT - 1; }
    if (side == 2) { e.x = 0; e.y = rand() % HEIGHT; }
    if (side == 3) { e.x = WIDTH - 1; e.y = rand() % HEIGHT; }
    enemies.push_back(e);
}

void draw() {
    std::vector<std::string> screen(HEIGHT, std::string(WIDTH, ' '));
    screen[player.y][player.x] = 'A';
    for (auto &enemy : enemies) screen[enemy.y][enemy.x] = 'E';
    for (auto &bullet : bullets) screen[bullet.y][bullet.x] = '*';

    clearScreen();
    std::cout << "Консольная игра. WASD — движение, f — выстрел, q — выход" << std::endl;
    std::cout << "Здоровье: " << health << "  Счет: " << score << "  Врагов: " << enemies.size() << std::endl;
    std::cout << std::string(WIDTH, '-') << std::endl;
    for (auto &line : screen) std::cout << line << std::endl;
    std::cout << std::string(WIDTH, '-') << std::endl;
}

int sign(int value) {
    if (value > 0) return 1;
    if (value < 0) return -1;
    return 0;
}

void update(char input) {
    if (input == 'w' && player.y > 0) player.y -= 1;
    if (input == 's' && player.y < HEIGHT - 1) player.y += 1;
    if (input == 'a' && player.x > 0) player.x -= 1;
    if (input == 'd' && player.x < WIDTH - 1) player.x += 1;
    if (input == 'f') bullets.push_back({player.x, player.y - 1});

    for (auto &bullet : bullets) {
        bullet.y -= 1;
    }
    bullets.erase(std::remove_if(bullets.begin(), bullets.end(), [](const Entity &b) {
        return b.y < 0;
    }), bullets.end());

    for (auto &enemy : enemies) {
        int dx = player.x - enemy.x;
        int dy = player.y - enemy.y;
        if (abs(dx) > abs(dy)) enemy.x += sign(dx);
        else enemy.y += sign(dy);
    }

    enemies.erase(std::remove_if(enemies.begin(), enemies.end(), [&](const Entity &enemy) {
        if (enemy.x == player.x && enemy.y == player.y) {
            health -= 1;
            return true;
        }
        return false;
    }), enemies.end());

    for (auto it = bullets.begin(); it != bullets.end();) {
        bool removed = false;
        for (auto jt = enemies.begin(); jt != enemies.end();) {
            if (it->x == jt->x && it->y == jt->y) {
                score += 5;
                jt = enemies.erase(jt);
                it = bullets.erase(it);
                removed = true;
                break;
            } else {
                ++jt;
            }
        }
        if (!removed) ++it;
    }

    if (spawnTimer <= 0) {
        spawnEnemy();
        spawnTimer = 12;
    }
    spawnTimer -= 1;
}

int main() {
    srand(static_cast<unsigned int>(time(nullptr)));
#ifdef _WIN32
#else
    setBufferedInput(false);
#endif
    char key = 0;
    while (health > 0) {
        draw();
        if (keyPressed(key)) {
            if (key == 'q') break;
            update(key);
        } else {
            update('\0');
        }
        Sleep(80);
    }
#ifdef _WIN32
#else
    setBufferedInput(true);
#endif
    clearScreen();
    std::cout << "Игра окончена" << std::endl;
    std::cout << "Ваш счет: " << score << std::endl;
    return 0;
}
