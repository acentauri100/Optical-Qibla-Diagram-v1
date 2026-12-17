"""Build browser data wrappers from raw ephemeris, printable board and tag geometry."""
import base64,json
from pathlib import Path
p=Path(__file__).resolve().parent
(p/'ephemeris.js').write_text('const EPHEMERIS='+ (p/'de421_solar_6h.json').read_text().strip()+';\n')
board={ext:base64.b64encode((p/('Kalibrasi_Gnomon_A4.'+ext)).read_bytes()).decode() for ext in ('pdf','svg')}
(p/'board-data.js').write_text('const BOARD_DATA='+json.dumps(board,separators=(',',':'))+';\nconst BOARD_TAGS='+ (p/'board_tags.json').read_text().strip()+';\n')
