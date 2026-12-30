"""Contrat du relais local, vérifié avec des trames synthétiques sans équipement."""
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from markaz_bridge import reading


class RelayTest(unittest.TestCase):
    def setUp(self):
        self.status = dict(live=True, config=dict(test_mode=False), data=dict(
            schema_version=3, station_id='markaz', test_fixture=False, boot_id=7,
            report_seq=14, water=dict(level_cm=32.5), raw=dict(water_level=167.5),
            link=dict(fresh=True, transport='LoRa')))

    def test_depth_and_rain(self):
        seq, sample = reading(self.status, 'LAB')
        self.assertEqual(seq, (7, 14))
        self.assertEqual(sample['level'], 32.5)
        self.assertIsNone(sample['rain'])

    def test_stale(self):
        self.status['live'] = False
        self.assertRaises(ValueError, reading, self.status, 'LAB')

    def test_missing(self):
        self.status['data']['water']['level_cm'] = None
        self.assertRaises(ValueError, reading, self.status, 'LAB')

    def test_fixture(self):
        self.status['data']['test_fixture'] = True
        self.assertRaises(ValueError, reading, self.status, 'LAB')


if __name__ == '__main__':
    unittest.main()
