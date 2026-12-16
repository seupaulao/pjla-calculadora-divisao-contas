import './Listagem.css';

import {
  IonAlert,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonTitle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { eyeOutline } from 'ionicons/icons';
import { useCallback, useEffect, useState } from 'react';
import { RegistroData, listRegistros, deleteAllRegistros } from '../services/DatabaseService';

const Listagem: React.FC = () => {
  const [registros, setRegistros] = useState<RegistroData[]>([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [modalRegistro, setModalRegistro] = useState<RegistroData | null>(null);
  const [present] = useIonToast();

  const carregarRegistros = useCallback(async () => {
    try {
      const data = await listRegistros();
      setRegistros(data);
    } catch {
      present({ message: 'Erro ao carregar registros.', duration: 2000, color: 'danger' });
    }
  }, [present]);

  useEffect(() => {
    carregarRegistros();
  }, [carregarRegistros]);

  const handleApagar = async () => {
    try {
      await deleteAllRegistros();
      setRegistros([]);
      present({ message: 'Registros apagados.', duration: 2000, color: 'success' });
    } catch {
      present({ message: 'Erro ao apagar registros.', duration: 2000, color: 'danger' });
    }
    setShowConfirm(false);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Listagem</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <div className="listagemContainer">
          <IonButton
            expand="block"
            color="danger"
            onClick={() => setShowConfirm(true)}
            disabled={registros.length === 0}
          >
            Apagar
          </IonButton>

          {registros.length === 0 ? (
            <p className="listagemEmpty">Nenhum registro salvo.</p>
          ) : (
            <IonList className="listagemList">
              {registros.map((reg) => (
                <IonItem key={reg.id} className="listagemItem" lines="full">
                  <IonLabel>
                    <div className="listagemItemRow">
                      <span className="listagemData">{reg.data}</span>
                      <span className="listagemTotal">R$ {reg.valorTotal.toFixed(2)}</span>
                      <button
                        className="listagemViewBtn"
                        onClick={() => setModalRegistro(reg)}
                        title="Visualizar detalhes"
                      >
                        <IonIcon icon={eyeOutline} />
                      </button>
                    </div>
                  </IonLabel>
                </IonItem>
              ))}
            </IonList>
          )}

          <IonAlert
            isOpen={showConfirm}
            header="Confirmação"
            message="Deseja realmente apagar todos os registros?"
            buttons={[
              {
                text: 'Não',
                role: 'cancel',
                handler: () => setShowConfirm(false),
              },
              {
                text: 'Sim',
                handler: () => {
                  handleApagar();
                },
              },
            ]}
            onDidDismiss={() => setShowConfirm(false)}
          />

          <IonModal
            isOpen={modalRegistro !== null}
            onDidDismiss={() => setModalRegistro(null)}
          >
            {modalRegistro && (
              <div className="modalContent">
                <IonHeader>
                  <IonToolbar>
                    <IonTitle>Detalhes</IonTitle>
                  </IonToolbar>
                </IonHeader>
                <div className="modalBody">
                  <p className="modalData"><strong>Data:</strong> {modalRegistro.data}</p>
                  <p className="modalTotal">
                    <strong>Valor total:</strong> R$ {modalRegistro.valorTotal.toFixed(2)}
                  </p>
                  <div className="modalAmigosHeader">
                    <span>Amigo</span>
                    <span>Valor</span>
                    <span>%</span>
                  </div>
                  {modalRegistro.amigos.map((a, i) => (
                    <div key={i} className="modalAmigoRow">
                      <span>{a.nome}</span>
                      <span>R$ {a.valor.toFixed(2)}</span>
                      <span>{a.percentual.toFixed(0)}%</span>
                    </div>
                  ))}
                  <IonButton
                    expand="block"
                    color="primary"
                    onClick={() => setModalRegistro(null)}
                    className="modalCloseBtn"
                  >
                    Fechar
                  </IonButton>
                </div>
              </div>
            )}
          </IonModal>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Listagem;
