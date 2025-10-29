/* JUEGO ASTEROID SLAYER */

// CONFIGURAMOS EL CANVAS

const lienzo=document.getElementById('lienzo');
const ctx=lienzo.getContext('2d')

function redimencionarCanvas(){
    lienzo.width=window.innerWidth
    lienzo.height= window.innerHeight
}

redimencionarCanvas()
window.addEventListener('resize', redimencionarCanvas)

//CONSTANTES DEL JUEGO

const VELOCIDAD_ANIMACION =60
const VELOCIDAD_MAXIMA_NAVE = 4
const ACELERACION_NAVE=0.5
const  VELOCIDAD_ROTACION=0.15
const VELOCIDAD_BALA=7
const VELOCIDAD_ASTEROIDE_MIN = 1
const VELOCIDAD_ASTEROIDE_MAX = 3

//VARIABLES GLOBALES
let estadoJuego='menu'
let puntuacion = 0
let nivel = 1
let vidas = 3
let mejorPuntuacion = localStorage.getItem('asteroidsMejorPuntuacion') || 0
let lastMoment = performance.now()

//arreglos 

let asteroides =[]
let balas = []
let particulas=[]


//NAVE
const nave = {
    x: lienzo.width/2,
    y: lienzo.height/2,
    angulo: 0,
    rotacion:0,
    velocidad: {x:0, y:0},
    radio: 15,

    rotar(direccion){
        if(direccion==='izquierda'){
            this.rotacion-=VELOCIDAD_ROTACION
        }else if(direccion==='derecha'){
            this.rotacion+=VELOCIDAD_ROTACION

        }
    },

    acelerar(){
        this.velocidad.x += Math.cos(this.rotacion)*ACELERACION_NAVE
        this.velocidad.y +=Math.sin(this.rotacion)*ACELERACION_NAVE

        //limite de velocidad

        const velocidad = Math.sqrt(this.velocidad.x**2+this.velocidad.y**2)
        if(velocidad>VELOCIDAD_MAXIMA_NAVE){
            this.velocidad.x=(this.velocidad.x/velocidad)*VELOCIDAD_MAXIMA_NAVE
            this.velocidad.y=(this.velocidad.y/velocidad)*VELOCIDAD_MAXIMA_NAVE

        }
    },
    actualizar(){
        this.angulo=this.rotacion
        this.x+=this.velocidad.x
        this.y+=this.velocidad.y
        //la nave sale del otro lado
        if (this.x<0) this.x=lienzo.width
        if (this.x>lienzo.width) this.x=0
        if (this.y<0) this.y=lienzo.height
        if (this.y>lienzo.height) this.y=0
    }, 

    dibujar(){
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angulo)

    // Cuerpo oscuro base
    ctx.fillStyle = '#0a0a0a'
    ctx.beginPath()
    ctx.moveTo(18, 0)
    ctx.lineTo(4, -8)
    ctx.lineTo(-8, -9)
    ctx.lineTo(-14, -4)
    ctx.lineTo(-14, 4)
    ctx.lineTo(-8, 9)
    ctx.lineTo(4, 8)
    ctx.closePath()
    ctx.fill()
    
    // Líneas neón cyan
    ctx.strokeStyle = '#00ffff'
    ctx.lineWidth = 2
    ctx.shadowBlur = 10
    ctx.shadowColor = '#00ffff'
    ctx.beginPath()
    ctx.moveTo(18, 0)
    ctx.lineTo(4, -8)
    ctx.lineTo(-8, -9)
    ctx.moveTo(18, 0)
    ctx.lineTo(4, 8)
    ctx.lineTo(-8, 9)
    ctx.stroke()
    
    // Líneas neón magenta
    ctx.strokeStyle = '#ff00ff'
    ctx.shadowColor = '#ff00ff'
    ctx.beginPath()
    ctx.moveTo(-8, -9)
    ctx.lineTo(-14, -4)
    ctx.lineTo(-14, 4)
    ctx.lineTo(-8, 9)
    ctx.stroke()
    ctx.shadowBlur = 0
    
    // Paneles energéticos
    ctx.fillStyle = '#00ff88'
    ctx.shadowBlur = 8
    ctx.shadowColor = '#00ff88'
    ctx.fillRect(-6, -2, 8, 1)
    ctx.fillRect(-6, 1, 8, 1)
    ctx.shadowBlur = 0
    
    // Cabina holográfica
    const cockpitGrad = ctx.createRadialGradient(6, 0, 0, 6, 0, 5)
    cockpitGrad.addColorStop(0, '#ffffff')
    cockpitGrad.addColorStop(0.3, '#00ffff')
    cockpitGrad.addColorStop(0.6, '#0088ff')
    cockpitGrad.addColorStop(1, '#004488')
    
    ctx.fillStyle = cockpitGrad
    ctx.shadowBlur = 20
    ctx.shadowColor = '#00ffff'
    ctx.beginPath()
    ctx.ellipse(6, 0, 5, 3.5, 0, 0, Math.PI * 2)
    ctx.fill()
    
    // Reflejo brillante
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.shadowBlur = 5
    ctx.shadowColor = '#ffffff'
    ctx.beginPath()
    ctx.ellipse(8, -1, 2, 1, -0.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
    
    // Borde de cabina
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(6, 0, 5, 3.5, 0, 0, Math.PI * 2)
    ctx.stroke()
    
    // Propulsor plasma
    if(teclas.ArrowUp){
        // Plasma exterior violeta
        const plasma = ctx.createRadialGradient(-14, 0, 0, -14, 0, 14)
        plasma.addColorStop(0, '#ffffff')
        plasma.addColorStop(0.2, '#00ffff')
        plasma.addColorStop(0.5, '#ff00ff')
        plasma.addColorStop(0.8, '#4400ff')
        plasma.addColorStop(1, 'transparent')
        
        ctx.fillStyle = plasma
        ctx.beginPath()
        ctx.arc(-14, 0, 14, 0, Math.PI * 2)
        ctx.fill()
        
        // Núcleo brillante
        ctx.fillStyle = '#ffffff'
        ctx.shadowBlur = 15
        ctx.shadowColor = '#00ffff'
        ctx.beginPath()
        ctx.arc(-14, 0, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
    }

    ctx.restore()
}, 

    reiniciar(){
        this.x=lienzo.width/2
        this.y=lienzo.height/2
        this.velocidad={x:0, y:0}
        this.rotacion=0
    }

}


function crearbala(){
    const bala={
        x: nave.x + Math.cos(nave.angulo)*20, 
        y: nave.y + Math.sin(nave.angulo)*20, 
        vx: Math.cos(nave.angulo) * VELOCIDAD_BALA+nave.velocidad.x, 
        vy: Math.sin(nave.angulo) * VELOCIDAD_BALA+nave.velocidad.y, 
        vida:60
    }
    balas.push(bala)
    reproducirSonido('disparo')
}

function actualizarBalas(){
    for(let i=balas.length-1;i>=0;i--){
        balas[i].x+=balas[i].vx
        balas[i].y+=balas[i].vy
        balas[i].vida--

        if(balas[i].vida <= 0 || 
            balas[i].x<0 || balas[i].x>lienzo.width ||
            balas[i].y<0 || balas[i].y>lienzo.height ){
                balas.splice(i, 1)
            } 

    }
}
function dibujarBalas(){
    ctx.fillStyle='#ffff00'
    for(let bala of balas){
        ctx.beginPath()
        ctx.arc(bala.x, bala.y, 3, 0, Math.PI*2)
        ctx.fill()
    }
}

//ASTEROIDES
function crearAsteroides(cantidad, x, y, tamaño=3){
    for(let i=0;i<cantidad;i++){
        const angulo = Math.random()*Math.PI*2
        const velocidad = VELOCIDAD_ASTEROIDE_MIN+Math.random()*(VELOCIDAD_ASTEROIDE_MAX-VELOCIDAD_ASTEROIDE_MIN)

        const distancia = 150+Math.random()*100
        asteroides.push({
            x: x+ Math.cos(angulo)*distancia, 
            y: y+ Math.sin(angulo)*distancia,
            vx: Math.cos(angulo)*velocidad,
            vy: Math.sin(angulo)*velocidad,
            tamaño: tamaño, 
            rotacion: Math.random()*Math.PI*2,
            velocidadRotacion: (Math.random()-0.5)*0.1

        })
    }

}

function actualizarAsteroides(){
    for (let i =0;i<asteroides.length;i++){
        asteroides[i].x += asteroides[i].vx
        asteroides[i].y += asteroides[i].vy
        asteroides[i].rotacion += asteroides[i].velocidadRotacion

        if(asteroides[i].x<0) asteroides[i].x=lienzo.width
        if(asteroides[i].x>lienzo.width) asteroides[i].x=0
        if(asteroides[i].y<0) asteroides[i].y=lienzo.height
        if(asteroides[i].y>lienzo.height) asteroides[i].y=0    
    }
}

function dibujarAsteroides(){
    ctx.strokeStyle='#00ff00'
    ctx.lineWidth=2

    for(let asteroide of asteroides){
        ctx.save()
        ctx.translate(asteroide.x, asteroide.y)
        ctx.rotate(asteroide.rotacion)

        const radio=8+asteroide.tamaño*6
        ctx.beginPath()
        for(let i=0;i<8;i++){
            const angulo =(i/8)*Math.PI*2
            const x = Math.cos(angulo)*radio
            const y = Math.sin(angulo) * radio

            if(i===0) ctx.moveTo(x, y)
                else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.stroke()
        ctx.restore()
    }
}

//COLISIONES
function calcularDistancia(x1,y1,x2,y2){
    const dx=x2-x1
    const dy=y2-y1
    return Math.sqrt(dx*dx+dy*dy)
}

function detectarColisionesBalasAsteroides(){
    for(let i=balas.length-1;i>=0;i--){
        for(let j=asteroides.length-1;j>=0;j--){
            const distancia = calcularDistancia(
                balas[i].x,
                balas[i].y,
                asteroides[j].x,
                asteroides[j].y
            )
            const radioAsteroide =8+asteroides[j].tamaño*6

            if(distancia<radioAsteroide+3){
                crearExplosion(asteroides[j].x, asteroides[j].y)

                const puntos =[100, 50, 20][asteroides[j].tamaño-1] || 10
                puntuacion +=puntos

                if(asteroides[j].tamaño>1){
                    crearAsteroides(2, asteroides[j].x, asteroides[j].y, asteroides[j].tamaño-1)
                }
                asteroides.splice(j, 1)
                balas.splice(i, 1)
                break

            }

        }

    }
}
//COLISIONES DE LA NAVE Y LOSASTERORIDES

function detectarColisionesNaveAsteroides(){
    if(estadoJuego !=='jugando')return

    for(let asteroide of asteroides){
        const distancia= calcularDistancia(nave.x, nave.y,  asteroide.x, asteroide.y)
        const radioAsteroide=8 + asteroide.tamaño*6

        if(distancia < nave.radio +radioAsteroide){
            vidas--
            crearExplosion(nave.x, nave.y, 12)

            if(vidas <= 0){
                actualizarMejorPuntuacion()
                mostrarMenu()
            }else {
                nave.reiniciar()
            }
        }

    }
}

//VISUALES
function crearExplosion(x, y, cantidad=8){
    reproducirSonido('explosion')
    for(let i=0;i<cantidad;i++){
        const angulo =(Math.PI*2*i)/cantidad
        particulas.push({
            x: x, 
            y: y,
            vx: Math.cos(angulo)*3, 
            vy: Math.sin(angulo)*3, 
            vida: 30, 
            vidaMaxima:30
        })

    }
}

function actualizarParticulas(){
    for(let i = particulas.length-1; i>=0;i--){
        particulas[i].x += particulas[i].vx
        particulas[i].y += particulas[i].vy
        particulas[i].vida--
        if(particulas[i].vida<=0) particulas.splice(i, 1)        
    }
}
function dibujarParticulas(){
    for (let particula of particulas){
        ctx.fillStyle=`rgba(255, 255, 0, ${particula.vida/particula.vidaMaxima})`
        ctx.beginPath()
        ctx.arc(particula.x, particula.y, 2, 0, Math.PI*2)
        ctx.fill()

    }
}

//SONIDO
function reproducirSonido(tipo){
    try{
        const contextAudio=new(window.AudioContext || window.webkitAudioContext)
        const ahora = contextAudio.currentTime
        const oscilador = contextAudio.createOscillator()
        const ganancia = contextAudio.createGain()

        oscilador.connect(ganancia)
        ganancia.connect(contextAudio.destination)

        if (tipo==='disparo'){
            oscilador.frequency.setValueAtTime(400, ahora)
            oscilador.frequency.setValueAtTime(200, ahora + 0.1)
            ganancia.gain.setValueAtTime(0.3, ahora)
            ganancia.gain.setValueAtTime(0, ahora + 0.1)
            oscilador.start(ahora)
            oscilador.stop(ahora+ 0.1)
        }else{
            oscilador.frequency.setValueAtTime(150, ahora)
            oscilador.frequency.setValueAtTime(50, ahora + 0.2)
            ganancia.gain.setValueAtTime(0.2, ahora)
            ganancia.gain.setValueAtTime(0, ahora + 0.2)
            oscilador.start(ahora)
            oscilador.stop(ahora+ 0.2)
        }

    }catch(e){

    }
}
const teclas ={
    ArrowLeft:false, 
    ArrowRight:false, 
    ArrowUp: false, 
    ' ': false
}
window.addEventListener('keydown', (e)=>{
    if (e.key in teclas) teclas[e.key]=true
    if (e.key === ' ' && estadoJuego === 'jugando'){
        e.preventDefault()
        crearbala()
    }
    if(e.key === 'Escape') mostrarMenu()
})
window.addEventListener('keyup', (e)=>{
    if(e.key in teclas) teclas[e.key]=false
})


// FUNCIONES JUEGO PRINCIPAL
function iniciarJuego(){
    estadoJuego='jugando'
    puntuacion=0
    nivel=1
    vidas=3
    nave.reiniciar()
    balas=[]
    asteroides=[]
    particulas=[]

    //actualizar la UI

    document.getElementById('puntuacion').textContent=puntuacion
    document.getElementById('nivel').textContent=nivel
    document.getElementById('vidas').textContent=vidas
    document.getElementById('mejorPuntuacion').textContent=mejorPuntuacion

    document.getElementById('menu').classList.remove('activo')

    crearAsteroides(3, lienzo.width/2, lienzo.height/2, 3)
    console.log('juego iniciado.... asteroides: ', asteroides.length, 'vidas: ', vidas)

}

//MENU PRINCIPAL

function mostrarMenu(){
    estadoJuego='menu'
    document.getElementById('menu').classList.add('activo')
    document.getElementById('textoMenu').textContent=
        vidas <=0? 'GAME OVER - presiona JUGAR para reintentar': 'presiona JUGAR para comenzar'
}

//ACTUALIZAR PUNTAJE EN  EL LOCALSTORANGE
function actualizarMejorPuntuacion(){
    if(puntuacion > mejorPuntuacion){
        mejorPuntuacion=puntuacion
        localStorage.setItem('asteroidsMejorPuntuacion', mejorPuntuacion)
    }
}

//ACTUALIZAR CADA FRAME

function actualizar(){
    if (estadoJuego!== 'jugando') return

    if(teclas.ArrowLeft) nave.rotar('izquierda')
    if(teclas.ArrowRight) nave.rotar('derecha')
    if (teclas.ArrowUp) nave.acelerar()
    
    nave.actualizar()
    actualizarBalas()
    actualizarAsteroides()
    actualizarParticulas()

    detectarColisionesBalasAsteroides()
    detectarColisionesNaveAsteroides()


    if(asteroides.length===0 && estadoJuego==='jugando'){
        nivel++
        crearAsteroides(3+nivel, lienzo.width/2, lienzo.height/2, 3)

    }

    document.getElementById('puntuacion').textContent=puntuacion
    document.getElementById('nivel').textContent=nivel
    document.getElementById('vidas').textContent=vidas
    document.getElementById('mejorPuntuacion').textContent=mejorPuntuacion

}

//DIBUJAR LOS ELEMENTOS DEL JUEGO

function dibujar(){
    ctx.fillStyle='#000'
    ctx.fillRect(0,0,lienzo.width, lienzo.height)

    nave.dibujar()
    dibujarBalas()
    dibujarAsteroides()
    dibujarParticulas()
}

//bucle PRINCIPAL DEL  GAME

function buclePrincipal(now){
    const dseg=(now-lastMoment)/1000.0
    if(dseg>1/VELOCIDAD_ANIMACION){
        lastMoment=now
        actualizar()
        dibujar()
    }

    requestAnimationFrame(buclePrincipal)
}

//INICIAR EL JUEGO

document.getElementById('mejorPuntuacion').textContent=mejorPuntuacion
document.getElementById('menu').classList.add('activo')
requestAnimationFrame(buclePrincipal)