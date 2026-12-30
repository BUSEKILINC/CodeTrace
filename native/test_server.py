import unittest
from server import docker_command,valid_payload,ORIGIN,HOST
class BridgeTests(unittest.TestCase):
    def test_isolation(self):
        cmd=docker_command("ct-test")
        for flag in ("--network=none","--read-only","--cap-drop=ALL","--security-opt=no-new-privileges","--pids-limit=32","--memory=256m","--pull=never","--user=65534:65534"): self.assertIn(flag,cmd)
        self.assertNotIn("--privileged",cmd);self.assertNotIn("-v",cmd)
    def test_validation(self):
        self.assertTrue(valid_payload({"source":"int main(){}","stdin":"","mode":"debug"}))
        for bad in ({},{"source":"x"*24001},{"source":"int main(){}","stdin":3},{"source":"test","mode":"shell"},[]): self.assertFalse(valid_payload(bad))
    def test_loopback(self):
        self.assertEqual(ORIGIN,"http://127.0.0.1:8765");self.assertEqual(HOST,"127.0.0.1")
if __name__=="__main__": unittest.main()
