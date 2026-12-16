import './Home.css';

import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonRange,
  IonTitle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { useState, useCallback } from 'react';
import { saveRegistro } from '../services/DatabaseService';

interface Amigo {
  nome: string;
  valor: number;
  percentual: number;
}

function gerarId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

const Home: React.FC = () => {
  const [quantidade, setQuantidade] = useState<number | null>(null);
  const [valorConta, setValorConta] = useState<number | null>(null);
  const [amigos, setAmigos] = useState<Amigo[]>([]);
  const [calculado, setCalculado] = useState(false);
  const [present] = useIonToast();

  const handleCalcular = useCallback(() => {
    if (!quantidade || quantidade < 1) {
      present({ message: 'Informe a quantidade de pessoas.', duration: 2000, color: 'warning' });
      return;
    }
    if (!valorConta || valorConta <= 0) {
      present({ message: 'Informe o valor da conta.', duration: 2000, color: 'warning' });
      return;
    }

    const pctEach = parseFloat((100 / quantidade).toFixed(2));
    const valEach = parseFloat((valorConta / quantidade).toFixed(2));
    const restVal = parseFloat((valorConta - valEach * quantidade).toFixed(2));

    const lista: Amigo[] = Array.from({ length: quantidade }, (_, i) => ({
      nome: `Amigo ${i + 1}`,
      valor: i === 0 ? parseFloat((valEach + restVal).toFixed(2)) : valEach,
      percentual: pctEach,
    }));

    setAmigos(lista);
    setCalculado(true);
  }, [quantidade, valorConta, present]);

  const handleLimpar = useCallback(() => {
    setQuantidade(null);
    setValorConta(null);
    setAmigos([]);
    setCalculado(false);
  }, []);

  const handleGravar = useCallback(async () => {
    if (amigos.length === 0) {
      present({ message: 'Calcule a divisão antes de gravar.', duration: 2000, color: 'warning' });
      return;
    }
    try {
      await saveRegistro({
        id: gerarId(),
        data: new Date().toLocaleString('pt-BR'),
        valorTotal: valorConta ?? 0,
        amigos,
      });
      present({ message: 'Registro salvo com sucesso!', duration: 2000, color: 'success' });
      handleLimpar();
    } catch {
      present({ message: 'Erro ao salvar registro.', duration: 2000, color: 'danger' });
    }
  }, [amigos, valorConta, present, handleLimpar]);

  const handlePercentualChange = useCallback(
    (index: number, novoPct: number) => {
      setAmigos((prev) => {
        const updated = [...prev];
        const oldPct = updated[index].percentual;
        const delta = parseFloat((novoPct - oldPct).toFixed(2));

        if (Math.abs(delta) < 0.01) return prev;

        const outros = updated.filter((_, i) => i !== index);
        const somaOutros = parseFloat(outros.reduce((s, a) => s + a.percentual, 0).toFixed(2));

        if (somaOutros === 0) {
          const equalPct = parseFloat(((100 - novoPct) / (updated.length - 1)).toFixed(2));
          updated.forEach((a, i) => {
            if (i !== index) a.percentual = equalPct;
          });
        } else {
          const novoTotalOutros = parseFloat((100 - novoPct).toFixed(2));
          updated.forEach((a, i) => {
            if (i !== index) {
              let pct = parseFloat(((a.percentual / somaOutros) * novoTotalOutros).toFixed(2));
              pct = Math.max(0, Math.min(100, pct));
              a.percentual = isNaN(pct) ? 0 : pct;
            }
          });
        }

        updated[index].percentual = novoPct;

        const valTotal = valorConta ?? 0;
        updated.forEach((a) => {
          a.valor = parseFloat(((a.percentual / 100) * valTotal).toFixed(2));
        });

        const somaFinal = parseFloat(updated.reduce((s, a) => s + a.percentual, 0).toFixed(2));
        if (Math.abs(somaFinal - 100) > 0.1) {
          const diff = parseFloat((100 - somaFinal).toFixed(2));
          updated[updated.length - 1].percentual = parseFloat(
            (updated[updated.length - 1].percentual + diff).toFixed(2)
          );
          updated[updated.length - 1].valor = parseFloat(
            ((updated[updated.length - 1].percentual / 100) * valTotal).toFixed(2)
          );
        }

        return updated;
      });
    },
    [valorConta]
  );

  const isCalculado = calculado && amigos.length > 0;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Dividir Conta</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <div className="homePageContainer">
          <div className="homeCard">
            <h2 className="homeTitle">Dividir Conta</h2>

            <IonInput
              label="Quantidade de pessoas"
              labelPlacement="stacked"
              type="number"
              fill="outline"
              placeholder="Ex: 4"
              value={quantidade}
              onIonInput={(e) => setQuantidade(Number(e.detail.value!) || null)}
            />

            <IonInput
              label="Valor da conta (R$)"
              labelPlacement="stacked"
              type="number"
              fill="outline"
              placeholder="Ex: 240,00"
              value={valorConta}
              onIonInput={(e) => setValorConta(Number(e.detail.value!) || null)}
            />

            <div className="homeButtonRow">
              <IonButton expand="block" color="medium" onClick={handleLimpar}>
                Limpar
              </IonButton>
              <IonButton expand="block" color="primary" onClick={handleCalcular}>
                Calcular
              </IonButton>
              <IonButton
                expand="block"
                className="gravarButton"
                onClick={handleGravar}
                disabled={!isCalculado}
              >
                Gravar
              </IonButton>
            </div>

            {isCalculado && (
              <div className="amigosSection">
                <h3 className="amigosTitle">Divisão</h3>
                <IonList className="amigosList">
                  {amigos.map((amigo, index) => (
                    <IonItem key={index} className="amigoItem" lines="full">
                      <div className="amigoRow">
                        <div className="amigoInfo">
                          <span className="amigoNome">{amigo.nome}</span>
                          <span className="amigoValor">R$ {amigo.valor.toFixed(2)}</span>
                        </div>
                        <div className="amigoSlider">
                          <IonRange
                            min={0}
                            max={100}
                            step={1}
                            value={amigo.percentual}
                          onIonChange={(e: CustomEvent) => {
                            const val = e.detail.value as number;
                            if (typeof val === 'number') {
                              handlePercentualChange(index, val);
                            }
                          }}
                          />
                          <span className="amigoPct">{amigo.percentual.toFixed(0)}%</span>
                        </div>
                      </div>
                    </IonItem>
                  ))}
                </IonList>
              </div>
            )}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
