#!/usr/bin/env python3
"""As imagens da casa do Início (DEC-265): converte cada render em avif, webp e, na base, jpeg de reserva, nos tamanhos do
computador e do celular, e anota tudo no manifesto (scripts/casa.json). Para quem: quem troca uma imagem da casa.

  python3 scripts/casa_imagens.py <pasta> --origem=render     (ou --origem=maquete, --origem=derivada)
  node scripts/casa.mjs --gravar                              (depois: escreve as imagens no index.html)

A pasta tem um arquivo por camada, com o nome "parada-camada" (os nomes estão no manifesto, em "paradas"): png, webp ou jpg.
  living-aberta.png       deitada, 16:10 ou 16:9 (o computador e o iPad deitado)
  living-aberta-pe.png    em pé, 3:4 (o celular e o iPad em pé); é opcional: sem ela, o celular usa a deitada
O tamanho do render: 2400 px de largura na deitada e 1350 px na em pé (menor também serve). O navegador escolhe a versão pela
tela: o celular fica nas menores, e a maior vai só para o iPad em pé e a tela densa.
Com --movimento, a pasta traz também os quadros do que se move (a cortina do living, a do cinema e a porta da entrada), já em avif:
  living-base-01.avif, living-pe-base-01.avif ... (o 01 é o mais perto de aberto), e a ponta que falta, com os nomes de sempre
  (cinema-aberta-base, cinema-aberta-sanca, cinema-aberta-tela, entrada-fechada-base, entrada-fechada-luz, e os "-pe").
Um movimento só entra completo; ao entrar, o controle dele aparece no aplicativo da página.
Só troca o que estiver na pasta; o resto fica como está. Nunca amplia. Precisa do numpy e do Pillow 11.3 ou mais novo (com avif)."""
import json, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SAIDA, MANIFESTO = RAIZ / 'assets/casa', RAIZ / 'scripts/casa.json'
LARGURAS = {'deitada': [2400, 1920, 1280], 'em-pe': [1350, 1120, 800]}
# O que se move: quantos quadros, de que camadas, e as camadas da ponta que não é a imagem parada de hoje
MOVIMENTO = {
    'living': {'quadros': 12, 'camadas': ['base', 'sanca'], 'ponta': [], 'troca': 'fechada'},
    'cinema': {'quadros': 8, 'camadas': ['base', 'sanca', 'tela'], 'ponta': ['aberta-base', 'aberta-sanca', 'aberta-tela'], 'troca': 'aberta-base'},
    'entrada': {'quadros': 8, 'camadas': ['base', 'luz'], 'ponta': ['fechada-base', 'fechada-luz'], 'troca': 'fechada-base'},
}
JPEG = 1280  # a reserva, só da base: quem não abre webp também não soma as camadas de luz

def sem_verde(im):
    """O codificador de avif trunca a cor em vez de arredondar: sem isto, cada camada puxa meio passo para o verde, em qualquer
    qualidade, e as camadas de luz somam o desvio. Compensa antes, com um grão fixo; o preto puro das luzes não muda."""
    a = np.asarray(im, float)
    grao = np.random.default_rng(7).random(a.shape[:2])[..., None]
    b = np.clip(np.floor(a + np.array([.70, -.53, .89]) + grao), 0, 255)
    return Image.fromarray(np.where(a.max(-1, keepdims=True) == 0, 0, b).astype('uint8'))

def movimento(pasta, m):
    destino = SAIDA / 'movimento'
    for parada, d in MOVIMENTO.items():
        quadros = [f'{parada}{pe}-{c}-{n:02d}.avif' for pe in ('', '-pe') for c in d['camadas'] for n in range(1, d['quadros'] + 1)]
        pontas = [f'{parada}-{c}{pe}' for c in d['ponta'] for pe in ('', '-pe')]
        tem = [q for q in quadros if (pasta / q).exists()]
        if not tem:
            continue
        falta = [q for q in quadros if q not in tem] + [x for x in pontas if x not in m['arquivos'] and not any((pasta / f'{x}{e}').exists() for e in ('.png', '.webp', '.jpg'))]
        if falta:
            print(f'{parada}: o movimento não entrou, faltam {len(falta)} arquivos: {", ".join(falta[:6])}')
            continue
        destino.mkdir(parents=True, exist_ok=True)
        for q in quadros:
            shutil.copyfile(pasta / q, destino / q)
        p = m['paradas'][parada]
        if d['ponta'] and d['ponta'][0] not in p['camadas']:   # a base da outra ponta logo acima da primeira; as luzes, no fim
            p['camadas'] = [p['camadas'][0], d['ponta'][0], *p['camadas'][1:], *d['ponta'][1:]]
        p['troca'] = d['troca']
        m.setdefault('movimento', {})[parada] = {'quadros': d['quadros'], 'camadas': d['camadas'], 'bytes': {f: sum((destino / q).stat().st_size for q in quadros if (f'{parada}-pe-' in q) == (f == 'em-pe')) for f in ('deitada', 'em-pe')}}
        print(f'{parada}: {len(quadros)} quadros do movimento')

def main():
    pasta = Path(sys.argv[1])
    origem = next((a.split('=')[1] for a in sys.argv if a.startswith('--origem=')), None)
    if origem not in ('render', 'maquete', 'derivada'):
        sys.exit('diga de onde vem: --origem=render, maquete ou derivada')
    m = json.loads(MANIFESTO.read_text())
    if '--movimento' in sys.argv:
        movimento(pasta, m)
    feitos = 0
    for parada, p in m['paradas'].items():
        for camada in p['camadas']:
            nome = f'{parada}-{camada}'
            for forma, fim in (('deitada', ''), ('em-pe', '-pe')):
                fonte = next((pasta / f'{nome}{fim}{x}' for x in ('.png', '.webp', '.jpg') if (pasta / f'{nome}{fim}{x}').exists()), None)
                if not fonte:
                    continue
                im = Image.open(fonte).convert('RGB')
                for velho in m['arquivos'].get(nome, {}).get(forma, {}).get('tamanhos', []):
                    for x in ('avif', 'webp', 'jpg'):
                        (SAIDA / f'{nome}{fim}-{velho["l"]}.{x}').unlink(missing_ok=True)
                maior = min(im.width, LARGURAS[forma][0])   # o render maior que o teto entra reduzido a ele
                larguras = [l for l in LARGURAS[forma] if l < maior * .9] + [maior]
                tamanhos = []
                for l in sorted(set(larguras)):
                    r = im if l == im.width else im.resize((l, round(im.height * l / im.width)), Image.LANCZOS)
                    base = p['camadas'].index(camada) == 0
                    arq = SAIDA / f'{nome}{fim}-{l}'
                    sem_verde(r).save(f'{arq}.avif', quality=58 if base else 50, speed=5)
                    r.save(f'{arq}.webp', quality=78 if base else 70, method=6)
                    t = {'l': l, 'a': r.height, 'avif': Path(f'{arq}.avif').stat().st_size, 'webp': Path(f'{arq}.webp').stat().st_size}
                    tamanhos.append(t)
                if forma == 'deitada' and base:
                    l = min(JPEG, im.width)
                    r = im if l == im.width else im.resize((l, round(im.height * l / im.width)), Image.LANCZOS)
                    r.save(SAIDA / f'{nome}-{l}.jpg', quality=80, optimize=True, progressive=True)
                m['arquivos'].setdefault(nome, {})[forma] = {'origem': origem, 'tamanhos': tamanhos}
                feitos += 1
                print(f'{nome} ({forma}): {im.width} × {im.height}, {origem}')
    m['arquivos'] = dict(sorted(m['arquivos'].items()))
    MANIFESTO.write_text(json.dumps(m, ensure_ascii=False, indent=1) + '\n')
    print(f'{feitos} imagens. Agora: node scripts/casa.mjs --gravar')

main()
