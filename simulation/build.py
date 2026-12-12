# Rebuilds simulation.html from template.html + data.js. Run: python3 build.py
import pathlib
here = pathlib.Path(__file__).parent
t = (here / 'template.html').read_text(encoding='utf-8')
d = (here / 'data.js').read_text(encoding='utf-8')
(here / 'simulation.html').write_text(t.replace('/*DATA*/', d), encoding='utf-8')
print('Built simulation.html')
