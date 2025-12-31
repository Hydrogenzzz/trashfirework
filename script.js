// 烟花效果核心逻辑
class Fireworks {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.particles = [];
        this.fireworks = [];
        this.mouse = { x: 0, y: 0 };
        this.autoFireworksCount = 0; // 自动生成的烟花计数
        
        this.init();
    }
    
    init() {
        // 设置Canvas尺寸
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        // 事件监听
        this.setupEventListeners();
        
        // 开始动画循环
        this.animate();
        
        // 自动生成烟花
        this.startAutoFireworks();
    }
    
    setupEventListeners() {
        // 窗口大小调整
        window.addEventListener('resize', () => {
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.canvas.width = this.width;
            this.canvas.height = this.height;
        });
        
        // 鼠标移动
        this.canvas.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        // 鼠标点击
        this.canvas.addEventListener('click', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            // 直接在点击位置创建爆炸效果，不需要从边缘飞来
            this.createParticles(this.mouse.x, this.mouse.y, this.getRandomColor());
        });
    }
    
    startAutoFireworks() {
        // 更智能的烟花生成逻辑，确保同一时刻最多10个自动生成的烟花
        const spawnFirework = () => {
            // 检查当前自动生成的烟花数量，如果少于10个，就生成新的
            if (this.autoFireworksCount < 10) {
                // 一次生成多个烟花，增加屏幕上的烟花数量
                const batchSize = Math.min(2, 10 - this.autoFireworksCount);
                for (let i = 0; i < batchSize; i++) {
                    // 目标位置设置在页面上方更高位置（30%-50%高度）
                    const targetX = Math.random() * this.width;
                    const targetY = Math.random() * this.height * 0.2 + this.height * 0.3;
                    this.createFirework(targetX, targetY, true); // 标记为自动生成的烟花
                }
            }
            
            // 更短的随机间隔，确保烟花生成更频繁
            const nextInterval = Math.random() * 300 + 100; // 100-400ms的随机间隔，加快发射频率
            setTimeout(spawnFirework, nextInterval);
        };
        
        // 开始生成烟花
        spawnFirework();
    }
    
    createFirework(targetX, targetY, isAuto = false) {
        // 从左右下三个方向随机选择发射位置
        let startX, startY;
        const spawnSide = Math.floor(Math.random() * 3);
        
        switch(spawnSide) {
            case 0: // 左侧
                startX = Math.random() * this.width * 0.2;
                startY = this.height;
                break;
            case 1: // 右侧
                startX = this.width - Math.random() * this.width * 0.2;
                startY = this.height;
                break;
            case 2: // 底部
                startX = Math.random() * this.width;
                startY = this.height;
                break;
        }
        
        // 计算速度向量，确保烟花飞向目标位置
        const dx = targetX - startX;
        const dy = targetY - startY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 随机调整角度，增加多样性
        const angleVariation = (Math.random() - 0.5) * 0.4; // ±0.2弧度的角度变化
        const angle = Math.atan2(dy, dx) + angleVariation;
        const speed = Math.random() * 5 + 10; // 适当增加初始速度到10-15，确保能到达更高的目标位置
        
        const firework = {
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            targetX: targetX,
            targetY: targetY,
            color: this.getRandomColor(),
            trail: [],
            exploded: false,
            isAuto: isAuto, // 标记是否是自动生成的烟花
            age: 0 // 烟花年龄，用于确保烟花不会太快消失
        };
        
        // 如果是自动生成的烟花，增加计数
        if (isAuto) {
            this.autoFireworksCount++;
        }
        
        this.fireworks.push(firework);
    }
    
    createParticles(x, y, color) {
        const particleCount = 200; // 增加粒子数量到200个
        
        for (let i = 0; i < particleCount; i++) {
            // 随机角度，不再是均匀分布，增加自然感
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 3; // 增加粒子初始速度
            
            const particle = {
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                size: Math.random() * 3 + 1.5, // 略微增加粒子大小
                alpha: 1,
                life: 1,
                decay: Math.random() * 0.015 + 0.008 // 延长粒子生命周期
            };
            
            this.particles.push(particle);
        }
    }
    
    getRandomColor() {
        const colors = [
            '#ff0000', '#ff6600', '#ffff00', '#00ff00',
            '#00ffff', '#0000ff', '#9900ff', '#ff00ff',
            '#ffffff', '#ffcc00', '#ff9999', '#99ffff'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    updateFireworks() {
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const firework = this.fireworks[i];
            
            // 更新位置
            firework.x += firework.vx;
            firework.y += firework.vy;
            
            // 重力影响
            firework.vy += 0.1;
            
            // 更新拖尾
            firework.trail.push({ x: firework.x, y: firework.y });
            if (firework.trail.length > 15) {
                firework.trail.shift();
            }
            
            // 更新烟花年龄
            firework.age++;
            
            // 检查是否到达目标位置或达到最高点
            const distance = Math.sqrt(
                Math.pow(firework.targetX - firework.x, 2) +
                Math.pow(firework.targetY - firework.y, 2)
            );
            
            // 区分自动生成和鼠标点击生成的烟花爆炸条件
            let shouldExplode;
            
            if (firework.isAuto) {
                // 自动生成的烟花爆炸条件：
                // 1. 接近目标位置
                // 2. 达到最高点开始下坠
                // 3. 上升到页面上方更高位置
                // 4. 年龄超过一定阈值（防止烟花长时间飞行不爆炸）
                // 5. 飞出屏幕边缘前强制爆炸
                shouldExplode = 
                    distance < 30 || 
                    (firework.vy > 0 && firework.y < this.height * 0.8) || // 允许烟花在更高位置开始下坠
                    firework.y < this.height * 0.2 || // 上升到页面20%高度才爆炸
                    firework.age > 300 || // 延长飞行时间到300帧（约5秒）
                    firework.x < -50 || firework.x > this.width + 50 || 
                    firework.y > this.height + 50;
            } else {
                // 鼠标点击生成的烟花爆炸条件：
                // 1. 必须接近目标位置（点击位置）
                // 2. 年龄超过一定阈值（防止烟花长时间飞行不爆炸）
                // 3. 飞出屏幕边缘前强制爆炸
                shouldExplode = 
                    distance < 40 || // 接近点击位置（40像素范围内）
                    firework.age > 400 || // 延长飞行时间到400帧（约6.7秒），确保有足够时间到达目标
                    firework.x < -100 || firework.x > this.width + 100 || 
                    firework.y < -100 || firework.y > this.height + 100;
            }
            
            if (shouldExplode) {
                // 爆炸
                this.createParticles(firework.x, firework.y, firework.color);
                
                // 如果是自动生成的烟花，减少计数
                if (firework.isAuto) {
                    this.autoFireworksCount--;
                }
                
                this.fireworks.splice(i, 1);
            }
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // 更新位置
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // 重力影响
            particle.vy += 0.2;
            
            // 阻力影响
            particle.vx *= 0.98;
            particle.vy *= 0.98;
            
            // 更新生命周期
            particle.life -= particle.decay;
            particle.alpha = particle.life;
            
            // 移除过期粒子
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    drawFireworks() {
        for (const firework of this.fireworks) {
            // 绘制拖尾
            this.ctx.globalAlpha = 0.8;
            this.ctx.lineWidth = 2;
            this.ctx.strokeStyle = firework.color;
            
            this.ctx.beginPath();
            for (let i = 0; i < firework.trail.length - 1; i++) {
                const alpha = (i + 1) / firework.trail.length * 0.8;
                this.ctx.globalAlpha = alpha;
                this.ctx.moveTo(firework.trail[i].x, firework.trail[i].y);
                this.ctx.lineTo(firework.trail[i + 1].x, firework.trail[i + 1].y);
            }
            this.ctx.stroke();
            
            // 绘制烟花头部
            this.ctx.globalAlpha = 1;
            this.ctx.fillStyle = firework.color;
            this.ctx.beginPath();
            this.ctx.arc(firework.x, firework.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawParticles() {
        for (const particle of this.particles) {
            this.ctx.globalAlpha = particle.alpha;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    animate() {
        // 半透明黑色背景，创建拖尾效果
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // 更新和绘制
        this.updateFireworks();
        this.updateParticles();
        this.drawFireworks();
        this.drawParticles();
        
        // 重置透明度
        this.ctx.globalAlpha = 1;
        
        requestAnimationFrame(() => this.animate());
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new Fireworks();
});